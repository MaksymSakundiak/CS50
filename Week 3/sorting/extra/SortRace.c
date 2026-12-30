/*

A race: how long does each algorithm REALLY take on this computer?

Every algorithm gets a copy of the same random numbers, and clock() measures how much processor time it needs.

    clang -O2 -o SortRace SortRace.c
    ./SortRace

(-O2 asks clang to optimize the program. Without it everything is a few times slower, but the order stays about the same.)

What to look for: when n becomes 10 times larger, the O(n^2) algorithms take about 100 times longer,
and the O(n log n) ones only about 11 to 13 times.

*/

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_N 1000000
#define MAX_VALUE 99999
#define SLOW_LIMIT 100000 // the O(n^2) algorithms sit out anything larger than this

// Global, because arrays this large could overflow the stack
int original[MAX_N];
int numbers[MAX_N];
int helper[MAX_N];

void swap(int a[], int i, int j)
{
    int temp = a[i];
    a[i] = a[j];
    a[j] = temp;
}

// ---------- O(n^2) ----------

void selection_sort(int a[], int n)
{
    for (int i = 0; i < n - 1; i++)
    {
        int smallest = i;
        for (int j = i + 1; j < n; j++)
        {
            if (a[j] < a[smallest])
            {
                smallest = j;
            }
        }
        swap(a, i, smallest);
    }
}

void bubble_sort(int a[], int n)
{
    for (int last = n - 1; last > 0; last--)
    {
        bool swapped = false;
        for (int i = 0; i < last; i++)
        {
            if (a[i] > a[i + 1])
            {
                swap(a, i, i + 1);
                swapped = true;
            }
        }
        if (!swapped)
        {
            return;
        }
    }
}

void insertion_range(int a[], int left, int right)
{
    for (int i = left + 1; i <= right; i++)
    {
        int value = a[i];
        int j = i;
        while (j > left && a[j - 1] > value)
        {
            a[j] = a[j - 1];
            j--;
        }
        a[j] = value;
    }
}

void insertion_sort(int a[], int n)
{
    insertion_range(a, 0, n - 1);
}

// ---------- in between ----------

void shell_sort(int a[], int n)
{
    int gap = 1;
    while (3 * gap + 1 < n)
    {
        gap = 3 * gap + 1;
    }
    for (; gap > 0; gap /= 3)
    {
        for (int i = gap; i < n; i++)
        {
            int value = a[i];
            int j = i;
            while (j >= gap && a[j - gap] > value)
            {
                a[j] = a[j - gap];
                j -= gap;
            }
            a[j] = value;
        }
    }
}

// ---------- O(n log n) ----------

void merge(int a[], int left, int middle, int right)
{
    int i = left;
    int j = middle + 1;
    for (int k = left; k <= right; k++)
    {
        if (j > right || (i <= middle && a[i] <= a[j]))
        {
            helper[k] = a[i++];
        }
        else
        {
            helper[k] = a[j++];
        }
    }
    for (int k = left; k <= right; k++)
    {
        a[k] = helper[k];
    }
}

void merge_range(int a[], int left, int right)
{
    if (left >= right)
    {
        return;
    }
    int middle = left + (right - left) / 2;
    merge_range(a, left, middle);
    merge_range(a, middle + 1, right);
    merge(a, left, middle, right);
}

void merge_sort(int a[], int n)
{
    merge_range(a, 0, n - 1);
}

void sink(int a[], int parent, int n)
{
    while (2 * parent + 1 < n)
    {
        int child = 2 * parent + 1;
        if (child + 1 < n && a[child + 1] > a[child])
        {
            child++;
        }
        if (a[parent] >= a[child])
        {
            return;
        }
        swap(a, parent, child);
        parent = child;
    }
}

void heap_sort(int a[], int n)
{
    for (int i = n / 2 - 1; i >= 0; i--)
    {
        sink(a, i, n);
    }
    for (int last = n - 1; last > 0; last--)
    {
        swap(a, 0, last);
        sink(a, 0, last);
    }
}

void quick_range(int a[], int low, int high)
{
    if (low >= high)
    {
        return;
    }
    swap(a, low + (high - low) / 2, high);
    int pivot = a[high];
    int border = low;
    for (int i = low; i < high; i++)
    {
        if (a[i] < pivot)
        {
            swap(a, i, border);
            border++;
        }
    }
    swap(a, border, high);
    quick_range(a, low, border - 1);
    quick_range(a, border + 1, high);
}

void quick_sort(int a[], int n)
{
    quick_range(a, 0, n - 1);
}

void tim_sort(int a[], int n)
{
    const int RUN = 32;
    for (int left = 0; left < n; left += RUN)
    {
        insertion_range(a, left, left + RUN - 1 < n ? left + RUN - 1 : n - 1);
    }
    for (int size = RUN; size < n; size *= 2)
    {
        for (int left = 0; left + size < n; left += 2 * size)
        {
            int middle = left + size - 1;
            int right = middle + size < n ? middle + size : n - 1;
            if (a[middle] > a[middle + 1])
            {
                merge(a, left, middle, right);
            }
        }
    }
}

// ---------- no comparisons at all ----------

void counting_sort(int a[], int n)
{
    int counts[MAX_VALUE + 1] = {0};
    for (int i = 0; i < n; i++)
    {
        counts[a[i]]++;
    }
    int next = 0;
    for (int v = 0; v <= MAX_VALUE; v++)
    {
        for (int c = 0; c < counts[v]; c++)
        {
            a[next++] = v;
        }
    }
}

void radix_sort(int a[], int n)
{
    for (int place = 1; MAX_VALUE / place > 0; place *= 10)
    {
        int start[11] = {0};
        for (int i = 0; i < n; i++)
        {
            start[a[i] / place % 10 + 1]++;
        }
        for (int d = 1; d < 10; d++)
        {
            start[d] += start[d - 1];
        }
        for (int i = 0; i < n; i++)
        {
            helper[start[a[i] / place % 10]++] = a[i];
        }
        memcpy(a, helper, n * sizeof(int));
    }
}

// ---------- the one that comes with C (stdlib.h) ----------

// qsort calls this whenever it wants to know which of two elements goes first (the * is explained in Week 4)
int compare(const void *a, const void *b)
{
    int x = *(const int *) a;
    int y = *(const int *) b;
    return (x > y) - (x < y);
}

void library_qsort(int a[], int n)
{
    qsort(a, n, sizeof(int), compare);
}

// ---------- the race ----------

typedef struct
{
    char *name;
    void (*sort)(int a[], int n); // a function can be a field, too
    bool slow;
} algorithm;

void race(int n)
{
    algorithm algorithms[] = {
        {"bubble", bubble_sort, true},
        {"selection", selection_sort, true},
        {"insertion", insertion_sort, true},
        {"shell", shell_sort, false},
        {"heap", heap_sort, false},
        {"merge", merge_sort, false},
        {"quick", quick_sort, false},
        {"timsort (simplified)", tim_sort, false},
        {"radix", radix_sort, false},
        {"counting", counting_sort, false},
        {"qsort from stdlib.h", library_qsort, false},
    };
    int count = sizeof(algorithms) / sizeof(algorithms[0]);

    printf("\nn = %i\n", n);
    for (int i = 0; i < count; i++)
    {
        if (algorithms[i].slow && n > SLOW_LIMIT)
        {
            printf("  %-22s too slow, skipped\n", algorithms[i].name);
            continue;
        }

        memcpy(numbers, original, n * sizeof(int)); // everyone starts with the same numbers
        clock_t start = clock();
        algorithms[i].sort(numbers, n);
        double ms = (double) (clock() - start) / CLOCKS_PER_SEC * 1000;

        bool ok = true;
        for (int k = 0; k < n - 1; k++)
        {
            if (numbers[k] > numbers[k + 1])
            {
                ok = false;
            }
        }
        printf("  %-22s %12.3f ms%s\n", algorithms[i].name, ms, ok ? "" : "   NOT SORTED!");
    }
}

int main(void)
{
    srand(50); // the same "random" numbers every time, so that runs can be compared
    for (int i = 0; i < MAX_N; i++)
    {
        original[i] = rand() % (MAX_VALUE + 1);
    }

    race(1000);
    race(10000);
    race(100000);
    race(1000000);
}

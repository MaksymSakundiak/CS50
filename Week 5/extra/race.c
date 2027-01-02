/*

A race: which data structure finds a word the fastest, and how much memory does it need for that?

All of them store the same random words, and then we search for some of them. clock() measures the processor time.

    clang -O2 -o race race.c
    ./race

What to look for when there are 10 times as many words:

- array, linked list       about 10 times slower (or even more): O(n)
- sorted array, tree       only a little slower: O(log n)
- hash table, trie         they don't look at more words than before: O(1). They still get a little slower, because the more memory
                           we use, the less of it fits into the small and fast memory of the processor (the cache)

The second race shows why an array is often better than a linked list, although both are O(n): we walk through the same numbers
with both of them. The processor loads memory in pieces of 64 or 128 bytes, so in an array the next numbers are already there.

*/

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_LENGTH 10
#define LETTERS 26
#define NUMBERS 5000000

typedef char word[MAX_LENGTH + 1];

typedef struct list_node
{
    word word;
    struct list_node *next;
} list_node;

typedef struct tree_node
{
    word word;
    struct tree_node *left;
    struct tree_node *right;
} tree_node;

typedef struct trie_node
{
    bool is_word;
    struct trie_node *children[LETTERS];
} trie_node;

typedef struct number_node
{
    int number;
    struct number_node *next;
} number_node;

int n;
size_t memory; // how many bytes we have asked for

word *words; // the unsorted array, and the words that we search for
word *sorted;
list_node *list;
tree_node *tree;
list_node **table;
trie_node *trie;

// Like calloc, but it counts the bytes, and it ends the program if there are none left
void *request(size_t bytes)
{
    void *p = calloc(1, bytes);
    if (p == NULL)
    {
        printf("No memory left\n");
        exit(1);
    }
    memory += bytes;
    return p;
}

// ---------- array ----------

void build_array(void)
{
    words = request(n * sizeof(word));
    for (int i = 0; i < n; i++)
    {
        int length = 5 + rand() % (MAX_LENGTH - 4); // 5 to 10 letters
        for (int j = 0; j < length; j++)
        {
            words[i][j] = 'a' + rand() % LETTERS;
        }
    }
}

bool search_array(const char *w)
{
    for (int i = 0; i < n; i++)
    {
        if (strcmp(words[i], w) == 0)
        {
            return true;
        }
    }
    return false;
}

void free_array(void)
{
    free(words);
}

// ---------- sorted array and binary search (Week 3) ----------

int compare(const void *a, const void *b)
{
    return strcmp(a, b);
}

void build_sorted(void)
{
    sorted = request(n * sizeof(word));
    memcpy(sorted, words, n * sizeof(word));
    qsort(sorted, n, sizeof(word), compare); // the sorting function that comes with C
}

bool search_sorted(const char *w)
{
    int low = 0;
    int high = n - 1;
    while (low <= high)
    {
        int middle = low + (high - low) / 2;
        int result = strcmp(w, sorted[middle]);
        if (result == 0)
        {
            return true;
        }
        else if (result < 0)
        {
            high = middle - 1;
        }
        else
        {
            low = middle + 1;
        }
    }
    return false;
}

void free_sorted(void)
{
    free(sorted);
}

// ---------- linked list ----------

void free_nodes(list_node *node)
{
    while (node != NULL)
    {
        list_node *next = node->next;
        free(node);
        node = next;
    }
}

void build_list(void)
{
    for (int i = 0; i < n; i++)
    {
        list_node *node = request(sizeof(list_node));
        strcpy(node->word, words[i]);
        node->next = list;
        list = node;
    }
}

bool search_list(const char *w)
{
    for (list_node *node = list; node != NULL; node = node->next)
    {
        if (strcmp(node->word, w) == 0)
        {
            return true;
        }
    }
    return false;
}

void free_list(void)
{
    free_nodes(list);
    list = NULL;
}

// ---------- binary search tree ----------

void build_tree(void)
{
    for (int i = 0; i < n; i++)
    {
        // place is the address of the pointer that has to change: first tree itself, then some left or right
        tree_node **place = &tree;
        while (*place != NULL)
        {
            place = strcmp(words[i], (*place)->word) < 0 ? &(*place)->left : &(*place)->right;
        }
        *place = request(sizeof(tree_node));
        strcpy((*place)->word, words[i]);
    }
}

bool search_tree(const char *w)
{
    tree_node *node = tree;
    while (node != NULL)
    {
        int result = strcmp(w, node->word);
        if (result == 0)
        {
            return true;
        }
        node = result < 0 ? node->left : node->right;
    }
    return false;
}

void free_subtree(tree_node *node)
{
    if (node != NULL)
    {
        free_subtree(node->left);
        free_subtree(node->right);
        free(node);
    }
}

void free_tree(void)
{
    free_subtree(tree);
    tree = NULL;
}

// ---------- hash table with n buckets ----------

int bucket(const char *w)
{
    unsigned int hash = 0;
    for (int i = 0; w[i] != '\0'; i++)
    {
        hash = hash * 31 + w[i];
    }
    return hash % n;
}

void build_table(void)
{
    table = request(n * sizeof(list_node *));
    for (int i = 0; i < n; i++)
    {
        list_node *node = request(sizeof(list_node));
        strcpy(node->word, words[i]);
        int b = bucket(words[i]);
        node->next = table[b];
        table[b] = node;
    }
}

bool search_table(const char *w)
{
    for (list_node *node = table[bucket(w)]; node != NULL; node = node->next)
    {
        if (strcmp(node->word, w) == 0)
        {
            return true;
        }
    }
    return false;
}

void free_table(void)
{
    for (int i = 0; i < n; i++)
    {
        free_nodes(table[i]);
    }
    free(table);
}

// ---------- trie ----------

void build_trie(void)
{
    trie = request(sizeof(trie_node));
    for (int i = 0; i < n; i++)
    {
        trie_node *node = trie;
        for (int j = 0; words[i][j] != '\0'; j++)
        {
            int letter = words[i][j] - 'a';
            if (node->children[letter] == NULL)
            {
                node->children[letter] = request(sizeof(trie_node));
            }
            node = node->children[letter];
        }
        node->is_word = true;
    }
}

bool search_trie(const char *w)
{
    trie_node *node = trie;
    for (int i = 0; w[i] != '\0'; i++)
    {
        node = node->children[w[i] - 'a'];
        if (node == NULL)
        {
            return false;
        }
    }
    return node->is_word;
}

void free_subtrie(trie_node *node)
{
    if (node != NULL)
    {
        for (int i = 0; i < LETTERS; i++)
        {
            free_subtrie(node->children[i]);
        }
        free(node);
    }
}

void free_trie(void)
{
    free_subtrie(trie);
}

// ---------- the races ----------

typedef struct
{
    const char *name;
    void (*build)(void);
    bool (*search)(const char *w);
    void (*free)(void);
} structure;

double seconds_since(clock_t start)
{
    return (double) (clock() - start) / CLOCKS_PER_SEC;
}

// Searches for random words until 0.2 seconds are over. Returns the time for one search in nanoseconds
double time_search(bool (*search)(const char *w))
{
    long long searches = 0;
    clock_t start = clock();
    while (seconds_since(start) < 0.2)
    {
        for (int i = 0; i < 100; i++)
        {
            if (!search(words[rand() % n]))
            {
                printf("Something is wrong, this word should exist\n");
                exit(1);
            }
        }
        searches += 100;
    }
    return seconds_since(start) * 1e9 / searches;
}

void search_race(void)
{
    structure structures[] = {
        {"array", build_array, search_array, free_array},
        {"linked list", build_list, search_list, free_list},
        {"sorted array", build_sorted, search_sorted, free_sorted},
        {"binary search tree", build_tree, search_tree, free_tree},
        {"trie", build_trie, search_trie, free_trie},
        {"hash table", build_table, search_table, free_table},
    };
    int length = sizeof(structures) / sizeof(structures[0]);

    printf("%-20s %8s %18s %18s\n", "", "words", "one search", "memory per word");
    for (n = 1000; n <= 100000; n *= 10)
    {
        srand(50); // the same random words each time
        for (int i = 0; i < length; i++)
        {
            memory = 0;
            structures[i].build();
            double ns = time_search(structures[i].search);
            printf("%-20s %8i %15.0f ns %12zu bytes\n", structures[i].name, n, ns, memory / n);
        }
        for (int i = length - 1; i >= 0; i--)
        {
            structures[i].free();
        }
        printf("\n");
    }
}

// Adds up all the numbers of a list, and returns how many milliseconds that took
double time_walk(number_node *first, long long *sum)
{
    clock_t start = clock();
    *sum = 0;
    for (number_node *node = first; node != NULL; node = node->next)
    {
        *sum += node->number;
    }
    return seconds_since(start) * 1000;
}

void walk_race(void)
{
    int *numbers = request(NUMBERS * sizeof(int));
    number_node *nodes = request(NUMBERS * sizeof(number_node));
    int *order = request(NUMBERS * sizeof(int));
    for (int i = 0; i < NUMBERS; i++)
    {
        numbers[i] = i % 100;
        nodes[i].number = i % 100;
        nodes[i].next = i + 1 < NUMBERS ? &nodes[i + 1] : NULL;
        order[i] = i;
    }

    printf("Adding up %i numbers:\n", NUMBERS);
    clock_t start = clock();
    long long sum = 0;
    for (int i = 0; i < NUMBERS; i++)
    {
        sum += numbers[i];
    }
    printf("array                                   %8.1f ms   (sum %lli)\n", seconds_since(start) * 1000, sum);

    double ms = time_walk(nodes, &sum);
    printf("list, nodes next to each other          %8.1f ms   (sum %lli)\n", ms, sum);

    // Shuffle the order, and connect the same nodes again
    for (int i = NUMBERS - 1; i > 0; i--)
    {
        int j = rand() % (i + 1);
        int temp = order[i];
        order[i] = order[j];
        order[j] = temp;
    }
    for (int i = 0; i < NUMBERS; i++)
    {
        nodes[order[i]].next = i + 1 < NUMBERS ? &nodes[order[i + 1]] : NULL;
    }
    ms = time_walk(&nodes[order[0]], &sum);
    printf("list, nodes all over the place          %8.1f ms   (sum %lli)\n", ms, sum);

    free(numbers);
    free(nodes);
    free(order);
}

int main(void)
{
    search_race();
    walk_race();
}

/*
Output on my Mac:
                        words         one search    memory per word
array                    1000            1042 ns           11 bytes
linked list              1000            1159 ns           24 bytes
sorted array             1000              82 ns           11 bytes
binary search tree       1000              87 ns           32 bytes
trie                     1000              24 ns         1302 bytes
hash table               1000              37 ns           32 bytes

array                   10000           10169 ns           11 bytes
linked list             10000           11160 ns           24 bytes
sorted array            10000             118 ns           11 bytes
binary search tree      10000             136 ns           32 bytes
trie                    10000              27 ns         1150 bytes
hash table              10000              42 ns           32 bytes

array                  100000          101090 ns           11 bytes
linked list            100000          112903 ns           24 bytes
sorted array           100000             175 ns           11 bytes
binary search tree     100000             204 ns           32 bytes
trie                   100000              85 ns          989 bytes
hash table             100000              45 ns           32 bytes

Adding up 5000000 numbers:
array                                        2.6 ms   (sum 247500000)
list, nodes next to each other              12.8 ms   (sum 247500000)
list, nodes all over the place             428.7 ms   (sum 247500000)
*/

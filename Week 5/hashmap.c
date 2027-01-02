// Algorithm:
/*

A hash map stores key-value pairs, like the dictionary from ADT.c: we give it a name and it gives us the phone number.
The idea: don't SEARCH for the right place, CALCULATE it!

1. A hash function turns the key into a number. The same key always gives the same number
2. number % capacity tells us into which bucket the key belongs
3. The hash table is an array of buckets, and each bucket is a linked list ("chaining")

    [0] -> NULL
    [1] -> Mario -> Yoshi -> NULL      two keys in one bucket: that's a COLLISION
    [2] -> Luigi -> NULL
    [3] -> NULL

To find Yoshi we go straight to bucket 1 and look at 2 names, no matter how many there are in the other buckets.

Running times (n keys in k buckets):

set, get, delete     O(n/k) if the keys are spread evenly. When the table grows together with n, that's a constant: O(1)
                     O(n) in the worst case, if all keys end up in the same bucket (then it's just one linked list)

n/k is called the LOAD FACTOR. When it reaches 1 we double the number of buckets (see grow). Every key gets a new bucket then,
because number % capacity changes together with the capacity.

What is a good hash function?

- the same key always gives the same number (so no rand()!)
- it's fast
- it spreads the keys evenly, and for that it uses ALL of the key

Here are 6 of them, and main counts how well they spread two lists of names:

1. first_letter       the first letter                                     all the names with an M are in one bucket
2. word_length        how many letters there are                           most names have between 4 and 8
3. sum_of_letters     all letters added up                                 better, but "listen" and "silent" are the same
4. three_letters      the first three letters, 26 * 26 * 26 possibilities  "Mario" and "Maria" are the same, and so are player1 and player2
5. times_31           multiply by 31 before adding the next letter         now the order matters. Java does it like this
6. fnv1a              mixes the bits of every letter into all the others   looks random, but isn't. Many real programs use it

(For the Speller problem CS50 asks for our OWN hash function and not one that we found somewhere, so this file is only for understanding them!)

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#hashing

*/

#include <ctype.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct node
{
    char *key;
    char *value;
    struct node *next;
} node;

// A pointer to a FUNCTION: it can point to any function that takes a string and returns an unsigned int.
// That's how we can try the same map with different hash functions
typedef unsigned int (*hash_function)(const char *key);

typedef struct
{
    node **buckets; // an array of linked lists, and a linked list is a pointer to a node
    int capacity;   // how many buckets there are
    int size;       // how many keys there are
    hash_function hash;
} map;

unsigned int first_letter(const char *key);
unsigned int word_length(const char *key);
unsigned int sum_of_letters(const char *key);
unsigned int three_letters(const char *key);
unsigned int times_31(const char *key);
unsigned int fnv1a(const char *key);

bool create(map *m, int capacity, hash_function hash);
int bucket_of(map *m, const char *key);
const char *get(map *m, const char *key);
bool set(map *m, const char *key, const char *value);
bool delete(map *m, const char *key);
void grow(map *m);
void print(map *m);
void free_map(map *m);
char *copy(const char *s);
void compare(const char *title, const char *keys[], int length);

int main(void)
{
    map phonebook;
    if (!create(&phonebook, 4, times_31))
    {
        return 1;
    }
    set(&phonebook, "Mario", "+1-617-555-0100");
    set(&phonebook, "Luigi", "+1-617-555-0101");
    set(&phonebook, "Peach", "+1-617-555-0102");
    set(&phonebook, "Yoshi", "+1-617-555-0103");
    print(&phonebook);

    set(&phonebook, "Toad", "+1-617-555-0104");  // the 5th key for 4 buckets, so the table grows
    set(&phonebook, "Mario", "+1-617-555-0199"); // the same key again: only the number changes
    delete(&phonebook, "Peach");
    printf("\n");
    print(&phonebook);

    const char *number = get(&phonebook, "Mario");
    printf("\nMario: %s\n", number != NULL ? number : "not found");
    number = get(&phonebook, "Bowser");
    printf("Bowser: %s\n", number != NULL ? number : "not found");
    free_map(&phonebook);

    // Which hash function is the best one?
    const char *names[] = {"Mario", "Luigi", "Peach", "Daisy", "Yoshi", "Toad", "Toadette", "Bowser",
                           "Wario", "Waluigi", "Rosalina", "Birdo", "Koopa", "Goomba", "Boo", "Lakitu",
                           "Kamek", "Pauline", "Nabbit", "Luma", "Spike", "Wiggler", "Petey", "Donkey"};
    compare("24 names", names, sizeof(names) / sizeof(names[0]));

    // And for player1, player2, player3, ... player100?
    char players[100][10];
    const char *keys[100];
    for (int i = 0; i < 100; i++)
    {
        // like printf, but it writes into a string (and never more than the size in the middle)
        snprintf(players[i], sizeof(players[i]), "player%i", i + 1);
        keys[i] = players[i];
    }
    compare("player1 to player100", keys, 100);
}

// ---------------------------------- The hash functions ----------------------------------

// (unsigned char) because a char can be negative, for example the ones that é consists of

unsigned int first_letter(const char *key)
{
    return toupper((unsigned char) key[0]) - 'A'; // A is 0, B is 1, ...
}

unsigned int word_length(const char *key)
{
    return strlen(key);
}

unsigned int sum_of_letters(const char *key)
{
    unsigned int hash = 0;
    for (int i = 0; key[i] != '\0'; i++)
    {
        hash += (unsigned char) key[i];
    }
    return hash;
}

// Like the digits of a number, but in base 26
unsigned int three_letters(const char *key)
{
    unsigned int hash = 0;
    for (int i = 0; i < 3 && key[i] != '\0'; i++)
    {
        hash = hash * 26 + toupper((unsigned char) key[i]) - 'A';
    }
    return hash;
}

// For long keys the number gets too large and starts again at 0. With an unsigned int that's allowed,
// and for a hash it doesn't matter, because it happens in the same way each time
unsigned int times_31(const char *key)
{
    unsigned int hash = 0;
    for (int i = 0; key[i] != '\0'; i++)
    {
        hash = hash * 31 + (unsigned char) key[i];
    }
    return hash;
}

// The two strange numbers were chosen by the people who invented it (Fowler, Noll and Vo)
unsigned int fnv1a(const char *key)
{
    unsigned int hash = 2166136261;
    for (int i = 0; key[i] != '\0'; i++)
    {
        hash ^= (unsigned char) key[i]; // ^ is XOR: a bit of the result is 1 if exactly one of the two bits is 1
        hash *= 16777619;
    }
    return hash;
}

// ---------------------------------- The map ----------------------------------

bool create(map *m, int capacity, hash_function hash)
{
    m->buckets = calloc(capacity, sizeof(node *)); // like malloc, but everything is 0, so all the lists are NULL (empty)
    m->capacity = capacity;
    m->size = 0;
    m->hash = hash;
    return m->buckets != NULL;
}

int bucket_of(map *m, const char *key)
{
    return m->hash(key) % m->capacity;
}

// Returns the value, or NULL if the key doesn't exist
const char *get(map *m, const char *key)
{
    for (node *n = m->buckets[bucket_of(m, key)]; n != NULL; n = n->next)
    {
        if (strcmp(n->key, key) == 0)
        {
            return n->value;
        }
    }
    return NULL;
}

// Returns false if there's no memory left
bool set(map *m, const char *key, const char *value)
{
    char *new_value = copy(value);
    if (new_value == NULL)
    {
        return false;
    }

    // Does the key exist already? Then it only gets a new value
    for (node *n = m->buckets[bucket_of(m, key)]; n != NULL; n = n->next)
    {
        if (strcmp(n->key, key) == 0)
        {
            free(n->value);
            n->value = new_value;
            return true;
        }
    }

    // As many keys as buckets? Time for a larger table
    if (m->size == m->capacity)
    {
        grow(m);
    }

    node *n = malloc(sizeof(node));
    char *new_key = copy(key);
    if (n == NULL || new_key == NULL)
    {
        free(n); // free(NULL) is allowed, it does nothing
        free(new_key);
        free(new_value);
        return false;
    }
    n->key = new_key;
    n->value = new_value;

    // Prepend it to the list of its bucket, like in struct.c. That's O(1)
    int i = bucket_of(m, key); // (after grow, because that changes the bucket)
    n->next = m->buckets[i];
    m->buckets[i] = n;
    m->size++;
    return true;
}

// Returns false if the key didn't exist
bool delete(map *m, const char *key)
{
    int i = bucket_of(m, key);
    node *before = NULL; // the node before n, or NULL if n is the first one
    for (node *n = m->buckets[i]; n != NULL; n = n->next)
    {
        if (strcmp(n->key, key) == 0)
        {
            if (before == NULL)
            {
                m->buckets[i] = n->next;
            }
            else
            {
                before->next = n->next;
            }
            free(n->key);
            free(n->value);
            free(n);
            m->size--;
            return true;
        }
        before = n;
    }
    return false;
}

// Twice as many buckets. The nodes stay where they are in memory, only their next pointers change
void grow(map *m)
{
    int capacity = m->capacity * 2;
    node **buckets = calloc(capacity, sizeof(node *));
    if (buckets == NULL)
    {
        return; // not a disaster: we keep the old table, and the lists get a bit longer
    }

    for (int i = 0; i < m->capacity; i++)
    {
        node *n = m->buckets[i];
        while (n != NULL)
        {
            node *next = n->next; // remember it, because we're going to change n->next
            int j = m->hash(n->key) % capacity;
            n->next = buckets[j];
            buckets[j] = n;
            n = next;
        }
    }
    free(m->buckets);
    m->buckets = buckets;
    m->capacity = capacity;
}

void print(map *m)
{
    for (int i = 0; i < m->capacity; i++)
    {
        printf("[%i]", i);
        for (node *n = m->buckets[i]; n != NULL; n = n->next)
        {
            printf(" -> %s %s", n->key, n->value);
        }
        printf("\n");
    }
}

void free_map(map *m)
{
    for (int i = 0; i < m->capacity; i++)
    {
        node *n = m->buckets[i];
        while (n != NULL)
        {
            node *next = n->next;
            free(n->key);
            free(n->value);
            free(n);
            n = next;
        }
    }
    free(m->buckets);
}

// Our own copy of a string, because the caller may change or free theirs (see Week 4)
char *copy(const char *s)
{
    char *t = malloc(strlen(s) + 1);
    if (t != NULL)
    {
        strcpy(t, s);
    }
    return t;
}

// ---------------------------------- The comparison ----------------------------------

// Puts the same keys into 6 maps, each with a different hash function, and looks at their lists
void compare(const char *title, const char *keys[], int length)
{
    const char *descriptions[] = {"first letter", "length", "sum of letters", "three letters", "times 31", "FNV-1a"};
    hash_function functions[] = {first_letter, word_length, sum_of_letters, three_letters, times_31, fnv1a};

    printf("\n%-24s %12s %12s %14s\n", title, "buckets used", "longest list", "average search");
    for (int f = 0; f < 6; f++)
    {
        map m;
        if (!create(&m, 8, functions[f]))
        {
            return;
        }
        for (int i = 0; i < length; i++)
        {
            set(&m, keys[i], "");
        }

        int used = 0;
        int longest = 0;
        int steps = 0;
        for (int i = 0; i < m.capacity; i++)
        {
            int nodes = 0;
            for (node *n = m.buckets[i]; n != NULL; n = n->next)
            {
                nodes++;
                steps += nodes; // it takes 1 step to find the first name of a list, 2 steps to find the second, ...
            }
            if (nodes > 0)
            {
                used++;
            }
            if (nodes > longest)
            {
                longest = nodes;
            }
        }
        printf("%-24s %5i of %3i %12i %8.1f steps\n", descriptions[f], used, m.capacity, longest, (double) steps / length);
        free_map(&m);
    }
}

/*
Output:
[0] -> Mario +1-617-555-0100
[1] -> Peach +1-617-555-0102
[2] -> Yoshi +1-617-555-0103 -> Luigi +1-617-555-0101
[3]

[0]
[1]
[2] -> Luigi +1-617-555-0101
[3]
[4] -> Mario +1-617-555-0199
[5]
[6] -> Toad +1-617-555-0104 -> Yoshi +1-617-555-0103
[7]

Mario: +1-617-555-0199
Bowser: not found

24 names                 buckets used longest list average search
first letter                13 of  32            3      1.6 steps
length                       6 of  32           11      3.9 steps
sum of letters              18 of  32            4      1.4 steps
three letters               18 of  32            2      1.2 steps
times 31                    16 of  32            4      1.5 steps
FNV-1a                      16 of  32            3      1.4 steps

player1 to player100     buckets used longest list average search
first letter                 1 of 128          100     50.5 steps
length                       3 of 128           90     41.4 steps
sum of letters              28 of 128            9      3.4 steps
three letters                1 of 128          100     50.5 steps
times 31                    69 of 128            3      1.3 steps
FNV-1a                      84 of 128            2      1.2 steps

So with a few names nearly everything works. But player1 to player100 all begin with the same letters, and then
"first letter" is nothing but one long linked list with 100 names.
*/

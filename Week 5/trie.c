// Algorithm:
/*

A trie (from reTRIEval, most people say "try") is a tree for words. Every node is an ARRAY with 26 pointers, one for each letter.
The words aren't stored anywhere, they are the PATHS from the root:

        root
        /  \
       M    T
       |    |
       A    O
       |   / \
       X* A   M*        * = a word ends here
          |
          D*            MAX, TOM, TOAD and TOADETTE
          |
          E - T - T - E*

To search for a word we follow its letters. Is there a NULL on the way? Then the word doesn't exist.
Did we get to the end? Then we still have to check if a word ENDS here: "TOA" is a path as well, but not a word.

Running times (n words, m is the length of the word):

insert, search, delete     O(m). The number of words doesn't matter at all! For the longest English words that's about 45 steps,
                           so compared to n it's a constant: O(1)

That sounds perfect, doesn't it? But we pay with memory: 26 pointers with 8 bytes each (+ the bool) are 216 bytes for EVERY node,
and almost all of these pointers are NULL.

Two things only a trie gives us for free:
- all words that start with the same letters (that's how autocomplete works)
- the words in alphabetical order, without sorting anything

Instead of the bool we could also store a value in each node, e.g. a phone number. Then the trie is a dictionary with key-value pairs.

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#tries

*/

#include <ctype.h>
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define LETTERS 26
#define MAX_LENGTH 50

typedef struct node
{
    bool is_word;                   // does a word end here?
    struct node *children[LETTERS]; // children[0] is A, children[1] is B, ... NULL: no word continues like this
} node;

node *create(void);
int position(char c);
bool insert(node *root, const char *word);
node *follow(node *root, const char *letters);
bool search(node *root, const char *word);
bool delete(node *root, const char *word);
void autocomplete(node *root, const char *beginning);
void print_words(node *n, char word[], int length);
int count_nodes(node *root);
void free_trie(node *root);

int main(void)
{
    node *root = create();
    if (root == NULL)
    {
        return 1;
    }

    const char *words[] = {"Tom", "Toadette", "Max", "Toad"};
    for (int i = 0; i < 4; i++)
    {
        if (!insert(root, words[i]))
        {
            printf("Can't insert %s\n", words[i]);
        }
    }

    printf("toad: %s\n", search(root, "toad") ? "found" : "not found");
    printf("toa:  %s\n", search(root, "toa") ? "found" : "not found"); // the path exists, but no word ends there
    printf("mario: %s\n", search(root, "mario") ? "found" : "not found");

    printf("\nEverything that starts with \"to\":\n");
    autocomplete(root, "to");

    delete(root, "toad");
    printf("\nAll words without toad:\n");
    autocomplete(root, ""); // all words start with nothing

    int nodes = count_nodes(root);
    printf("\n%i nodes with %zu bytes each = %zu bytes\n", nodes, sizeof(node), nodes * sizeof(node));

    free_trie(root);
}

node *create(void)
{
    return calloc(1, sizeof(node)); // like malloc, but everything is 0: is_word is false, and all the pointers are NULL
}

// Which of the 26 pointers belongs to this letter? -1 if it isn't a letter
int position(char c)
{
    if (!isalpha((unsigned char) c))
    {
        return -1;
    }
    return toupper((unsigned char) c) - 'A';
}

// Returns false if there's something else than letters in the word, or if there's no memory left
bool insert(node *root, const char *word)
{
    int length = strlen(word);
    if (length == 0 || length > MAX_LENGTH)
    {
        return false;
    }
    for (int i = 0; i < length; i++)
    {
        if (position(word[i]) == -1)
        {
            return false;
        }
    }

    node *n = root;
    for (int i = 0; i < length; i++)
    {
        int p = position(word[i]);
        if (n->children[p] == NULL) // nobody was here before us, so we make a new node
        {
            n->children[p] = create();
            if (n->children[p] == NULL)
            {
                return false;
            }
        }
        n = n->children[p];
    }
    n->is_word = true;
    return true;
}

// Follows the letters and returns the node where we end up, or NULL if there's no such path
node *follow(node *root, const char *letters)
{
    node *n = root;
    for (int i = 0; letters[i] != '\0' && n != NULL; i++)
    {
        int p = position(letters[i]);
        n = p == -1 ? NULL : n->children[p];
    }
    return n;
}

bool search(node *root, const char *word)
{
    node *n = follow(root, word);
    return n != NULL && n->is_word;
}

// The simple way: the nodes stay, we only remember that no word ends here any more
bool delete(node *root, const char *word)
{
    if (!search(root, word))
    {
        return false;
    }
    follow(root, word)->is_word = false;
    return true;
}

// Prints all words that start with these letters
void autocomplete(node *root, const char *beginning)
{
    node *n = follow(root, beginning);
    if (n == NULL)
    {
        return;
    }

    char word[MAX_LENGTH + 1];
    int length = strlen(beginning); // (no path is longer than MAX_LENGTH, so it fits)
    for (int i = 0; i < length; i++)
    {
        word[i] = toupper((unsigned char) beginning[i]);
    }
    print_words(n, word, length);
}

// word contains the letters on the way to this node
void print_words(node *n, char word[], int length)
{
    if (n->is_word)
    {
        word[length] = '\0';
        printf("%s\n", word);
    }
    for (int i = 0; i < LETTERS; i++) // from A to Z, so the words come out in alphabetical order
    {
        if (n->children[i] != NULL)
        {
            word[length] = 'A' + i;
            print_words(n->children[i], word, length + 1);
        }
    }
}

int count_nodes(node *root)
{
    if (root == NULL)
    {
        return 0;
    }
    int nodes = 1;
    for (int i = 0; i < LETTERS; i++)
    {
        nodes += count_nodes(root->children[i]);
    }
    return nodes;
}

// The children first, then the node, like in tree.c
void free_trie(node *root)
{
    if (root == NULL)
    {
        return;
    }
    for (int i = 0; i < LETTERS; i++)
    {
        free_trie(root->children[i]);
    }
    free(root);
}

/*
Output:
toad: found
toa:  not found
mario: not found

Everything that starts with "to":
TOAD
TOADETTE
TOM

All words without toad:
MAX
TOADETTE
TOM

13 nodes with 216 bytes each = 2808 bytes
*/

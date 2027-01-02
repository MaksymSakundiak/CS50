// Algorithm:
/*

A binary search tree (BST) is a binary tree (tree.c) with one rule:

Everything in the LEFT subtree is smaller than the node, and everything in the RIGHT subtree is larger.
(This has to be true for every node, not just for the root)

              4
            /   \
           2     6
          / \   / \
         1   3 5   7

So we get the best of both worlds:
- Searching works like binary search in a sorted array: compare once, and forget about one of the two subtrees
- Inserting works like in a linked list: one pointer changes, and nothing has to be moved

Running times (h is the height of the tree):

search, insert, delete       O(h)
print everything in order    𝚯(n)

If the tree is balanced, h is about log n. 1,000,000 numbers only need 20 levels!
But nobody guarantees that. Insert 1, 2, 3, 4, ... in this order, and each one goes to the right of the one before:
the tree has become a linked list, h = n, and searching is O(n) again. That's why real programs use trees that
balance themselves with rotations while you insert (AVL trees, red-black trees). See rotate_left below.

Pseudo code (search):

If there is no tree
    Return false
Else if the number is smaller than the node's number
    Search the left subtree
Else if the number is larger than the node's number
    Search the right subtree
Else
    Return true

Deleting a node has 3 cases:

1. It's a leaf                - simply remove it
2. It has one child           - the child takes its place
3. It has two children        - overwrite its number with the next larger one (the smallest number of the right subtree),
                                then delete that one over there. It has no left child, so that's case 1 or 2

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#bst

*/

#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct node
{
    int number;
    struct node *left;
    struct node *right;
} node;

node *insert(node *root, int number);
bool search(node *root, int number);
node *delete(node *root, int number);
node *rotate_left(node *root);
int height(node *root);
void draw(node *root, int level);
void print_sorted(node *root);
void free_tree(node *root);

int main(void)
{
    int numbers[] = {4, 2, 6, 1, 3, 5, 7};
    int length = sizeof(numbers) / sizeof(numbers[0]);

    node *tree = NULL;
    for (int i = 0; i < length; i++)
    {
        tree = insert(tree, numbers[i]);
    }
    draw(tree, 0);
    printf("sorted: ");
    print_sorted(tree);
    printf("\nheight: %i\n", height(tree));
    printf("5: %s\n", search(tree, 5) ? "found" : "not found");
    printf("8: %s\n", search(tree, 8) ? "found" : "not found");

    // All three cases
    tree = delete(tree, 1); // a leaf
    tree = delete(tree, 2); // has only one child now, the 3
    tree = delete(tree, 4); // the root, with two children: the 5 takes its place
    printf("\nwithout 1, 2 and 4:\n");
    draw(tree, 0);
    free_tree(tree);

    // The worst case: numbers that are already sorted
    node *list = NULL;
    for (int i = 1; i <= 3; i++)
    {
        list = insert(list, i);
    }
    printf("\n1, 2, 3 in this order, height %i:\n", height(list));
    draw(list, 0);

    list = rotate_left(list);
    printf("\nafter one rotation, height %i:\n", height(list));
    draw(list, 0);
    free_tree(list);
}

// Returns the root of the tree with the new number in it. That's the same root as before, unless the tree was empty
node *insert(node *root, int number)
{
    // We've fallen off the tree, so this is the free place where the number belongs
    if (root == NULL)
    {
        node *n = malloc(sizeof(node));
        if (n != NULL)
        {
            n->number = number;
            n->left = NULL;
            n->right = NULL;
        }
        return n; // (if there's no memory left, that's NULL and the tree stays as it was)
    }

    if (number < root->number)
    {
        root->left = insert(root->left, number);
    }
    else if (number > root->number)
    {
        root->right = insert(root->right, number);
    }
    // Otherwise the number is already here. We don't store it twice
    return root;
}

bool search(node *root, int number)
{
    if (root == NULL)
    {
        return false;
    }
    else if (number < root->number)
    {
        return search(root->left, number);
    }
    else if (number > root->number)
    {
        return search(root->right, number);
    }
    else
    {
        return true;
    }
}

// Returns the root of the tree without the number
node *delete(node *root, int number)
{
    if (root == NULL)
    {
        return NULL; // it wasn't in the tree
    }

    if (number < root->number)
    {
        root->left = delete(root->left, number);
    }
    else if (number > root->number)
    {
        root->right = delete(root->right, number);
    }

    // Found it. Cases 1 and 2: there's no left child, or no right child (or none at all, then other is NULL)
    else if (root->left == NULL || root->right == NULL)
    {
        node *other = root->left != NULL ? root->left : root->right;
        free(root);
        return other;
    }

    // Case 3: two children
    else
    {
        node *next = root->right; // one step to the right, then as far to the left as possible
        while (next->left != NULL)
        {
            next = next->left;
        }
        root->number = next->number;
        root->right = delete(root->right, next->number);
    }
    return root;
}

/*
Lifts the right child up by one level:

    1                2
     \              / \
      2     ->     1   3
       \
        3

The order from left to right stays the same (1, 2, 3), so it's still a search tree
*/
node *rotate_left(node *root)
{
    if (root == NULL || root->right == NULL)
    {
        return root; // there's nothing that we could lift up
    }
    node *up = root->right;
    root->right = up->left; // whatever was between the two has to change sides
    up->left = root;
    return up;
}

int height(node *root)
{
    if (root == NULL)
    {
        return 0;
    }
    int left = height(root->left);
    int right = height(root->right);
    return 1 + (left > right ? left : right);
}

// Draws the tree lying on its side, with the root on the left (tilt your head to the left to see it)
void draw(node *root, int level)
{
    if (root == NULL)
    {
        return;
    }
    draw(root->right, level + 1);
    printf("%*s%i\n", 4 * level, "", root->number); // %*s prints as many spaces as the number before it says
    draw(root->left, level + 1);
}

// In-order: left, node, right
void print_sorted(node *root)
{
    if (root == NULL)
    {
        return;
    }
    print_sorted(root->left);
    printf("%i ", root->number);
    print_sorted(root->right);
}

void free_tree(node *root)
{
    if (root == NULL)
    {
        return;
    }
    free_tree(root->left);
    free_tree(root->right);
    free(root);
}

/*
Output:
        7
    6
        5
4
        3
    2
        1
sorted: 1 2 3 4 5 6 7
height: 3
5: found
8: not found

without 1, 2 and 4:
        7
    6
5
    3

1, 2, 3 in this order, height 3:
        3
    2
1

after one rotation, height 2:
    3
2
    1
*/

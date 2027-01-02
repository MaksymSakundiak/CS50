// Algorithm:
/*

A tree is like a linked list whose nodes have more than one "next": each node can point to several other nodes, its children.

root      - the node at the very top, the only one without a parent. To keep a tree we only need a pointer to its root
            (just like a linked list was only a pointer to its first node)
child     - a node directly below another one, which is its parent
leaf      - a node without children
subtree   - any node together with everything below it. It's a complete tree again!
height    - the number of levels (an empty tree has height 0)

In a BINARY tree every node has at most 2 children: left and right.

              4
            /   \
           2     6
          / \   / \
         1   3 5   7

Since every subtree is a tree again, the functions for trees are usually recursive, and they all look like this:

If there is no tree (NULL)
    Quit
Do something with this node
Do the same with the left subtree
Do the same with the right subtree

WHEN we do something with the node decides in which order the nodes are visited:

pre-order     node, left, right     4 2 1 3 6 5 7     e.g. to copy a tree, or to print folders and what's in them
in-order      left, node, right     1 2 3 4 5 6 7     in a binary SEARCH tree (bst.c) that's the sorted order
post-order    left, right, node     1 3 2 5 7 6 4     e.g. to free a tree: children first, because we need the node to find them
level-order   level by level        4 2 6 1 3 5 7     needs a queue, not recursion

Running time: each of these functions visits every node exactly once, so they are all 𝚯(n)
Extra memory: O(height) for the calls waiting on the stack, and O(n) for the queue

This tree isn't sorted on purpose, we put it together by hand. For the one that sorts itself, see bst.c

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#trees

*/

#include <stdio.h>
#include <stdlib.h>

typedef struct node
{
    int number;
    struct node *left;
    struct node *right;
} node;

node *create(int number, node *left, node *right);
int count(node *root);
int height(node *root);
void draw(node *root, int level);
void print_preorder(node *root);
void print_inorder(node *root);
void print_postorder(node *root);
void print_level_order(node *root);
void free_tree(node *root);

int main(void)
{
    // We build the tree from the picture from the bottom to the top: first the children, then their parent
    node *two = create(2, create(1, NULL, NULL), create(3, NULL, NULL));
    node *six = create(6, create(5, NULL, NULL), create(7, NULL, NULL));
    node *root = create(4, two, six);

    draw(root, 0);

    printf("\nnodes:       %i\n", count(root));
    printf("height:      %i\n", height(root));

    printf("pre-order:   ");
    print_preorder(root);
    printf("\nin-order:    ");
    print_inorder(root);
    printf("\npost-order:  ");
    print_postorder(root);
    printf("\nlevel-order: ");
    print_level_order(root);
    printf("\n");

    free_tree(root);
}

// Makes one node and returns its address
node *create(int number, node *left, node *right)
{
    node *n = malloc(sizeof(node));
    if (n == NULL)
    {
        // exit ends the whole program, no matter in which function we are. All of our memory is given back then
        printf("No memory left\n");
        exit(1);
    }
    n->number = number;
    n->left = left;
    n->right = right;
    return n;
}

// This node, plus everything on the left, plus everything on the right
int count(node *root)
{
    if (root == NULL)
    {
        return 0;
    }
    return 1 + count(root->left) + count(root->right);
}

// One level for this node, plus the HIGHER one of the two subtrees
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

void print_preorder(node *root)
{
    if (root == NULL)
    {
        return;
    }
    printf("%i ", root->number);
    print_preorder(root->left);
    print_preorder(root->right);
}

void print_inorder(node *root)
{
    if (root == NULL)
    {
        return;
    }
    print_inorder(root->left);
    printf("%i ", root->number);
    print_inorder(root->right);
}

void print_postorder(node *root)
{
    if (root == NULL)
    {
        return;
    }
    print_postorder(root->left);
    print_postorder(root->right);
    printf("%i ", root->number);
}

// Everyone who is served sends their children to the end of the line
void print_level_order(node *root)
{
    if (root == NULL)
    {
        return;
    }

    // A queue of pointers to nodes. Every node joins it exactly once, so we know how much room we need
    node **queue = malloc(count(root) * sizeof(node *));
    if (queue == NULL)
    {
        return;
    }
    int front = 0;
    int back = 0;

    queue[back] = root;
    back++;
    while (front < back)
    {
        node *n = queue[front];
        front++;
        printf("%i ", n->number);

        if (n->left != NULL)
        {
            queue[back] = n->left;
            back++;
        }
        if (n->right != NULL)
        {
            queue[back] = n->right;
            back++;
        }
    }
    free(queue);
}

// Post-order: after free(root) we wouldn't be allowed to look at root->left any more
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

nodes:       7
height:      3
pre-order:   4 2 1 3 6 5 7
in-order:    1 2 3 4 5 6 7
post-order:  1 3 2 5 7 6 4
level-order: 4 2 6 1 3 5 7
*/

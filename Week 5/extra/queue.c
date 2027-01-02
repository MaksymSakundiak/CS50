// Algorithm:
/*

The queue from ADT.c: First In First Out, like the line in a store.

front is the index of the person who's next, and size is the number of people who are waiting. After dequeue nobody has to move,
only front goes one place further. And at the end of the array we simply continue at the beginning, because those places
are free again in the meantime:

(front + size) % CAPACITY     the first free place
(front + 1) % CAPACITY        the one after the person at the front

    [0]    [1]    [2]    [3]
   Emil     -     Cleo   Dora       front is 2, size is 3. Cleo is next, then Dora, and then Emil

Running time: enqueue and dequeue are both O(1)

Visuals: https://maksymsakundiak.github.io/CS50/Week5git/#queues

*/

#include <stdbool.h>
#include <stdio.h>

#define CAPACITY 4

typedef struct
{
    const char *people[CAPACITY];
    int front;
    int size;
} queue;

bool enqueue(queue *q, const char *person);
const char *dequeue(queue *q);

int main(void)
{
    queue line = {.front = 0, .size = 0};

    enqueue(&line, "Ann");
    enqueue(&line, "Ben");
    enqueue(&line, "Cleo");
    printf("%s is served\n", dequeue(&line));
    printf("%s is served\n", dequeue(&line));

    enqueue(&line, "Dora");
    enqueue(&line, "Emil"); // the end of the array is reached, so Emil gets place 0
    enqueue(&line, "Finn");
    if (!enqueue(&line, "Gus"))
    {
        printf("The queue is full, sorry Gus\n");
    }

    while (line.size > 0)
    {
        printf("%s is served\n", dequeue(&line));
    }
}

// Joins the line at its end. Returns false if it's full
bool enqueue(queue *q, const char *person)
{
    if (q->size == CAPACITY)
    {
        return false;
    }
    q->people[(q->front + q->size) % CAPACITY] = person;
    q->size++;
    return true;
}

// Returns the person at the front, or NULL if nobody is waiting
const char *dequeue(queue *q)
{
    if (q->size == 0)
    {
        return NULL;
    }
    const char *person = q->people[q->front];
    q->front = (q->front + 1) % CAPACITY;
    q->size--;
    return person;
}

/*
Output:
Ann is served
Ben is served
The queue is full, sorry Gus
Cleo is served
Dora is served
Emil is served
Finn is served
*/

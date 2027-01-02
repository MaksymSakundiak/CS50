/*
ADT(Abstract data types) - we really care about what design or what functionality they have to offer, rather than
caring much about how they are implemented "under the hood".

e.g. We can implement queues and stacks in a number of ways, but the functionality they offer is actually what we would want to use
in the real world

1. QUEUES
Queues have a FIFO property: First In First Out, we can imagine the queue in say a store and whoever comes first gets served first thus he's out first, and so on
it has 2 operations:

enqueue - joining the line at its END
dequeue - leaving the line from its FRONT (because it's your turn)


One possible implementation:

#define CAPACITY 100

typedef struct {
    person people[CAPACITY];
    int front;
    int size;
} queue;

array of people is responsible for how long the queue is or how many people(people is an array of elements of type person) can be there at max
size is an int holding the actual amount of persons in it at a time
and front is the index of the person who's next. Without it, everybody would have to move one place forward after each dequeue, and that's O(n)
(the working version: extra/queue.c)

I first wrote const int CAPACITY = 100; but in C that's not a real constant, it's a variable that we promise not to change.
clang only warns us about it, but gcc doesn't compile a struct with an array of that size. #define simply replaces the word with the number

The downside of this implementation is that we statically hardcoded the # of people in the queue, so neither constantly updating it nor setting the initial value to be very large
is a good solution, we should abstract away and not hardcode something like this.
(The solutions are an array that grows, see list.c, or a linked list, see struct.c)

2. STACKS
Stacks have a LIFO property (Last In First Out), analogously to the stack of clothes, we pile them up and we pick up the last one that we put on it firstly instead of the first one, which is at the bottom
it has 2 operations as well:

push - put something on top
pop - take the thing on top away

e.g.
In a mail box messages are stacked on top of one another and we usually open the first one at the top, which is the latest to arrive
maybe stacks don't give us that fairness consequence as the queues do, but they certainly provide us with efficiency, and it depends on the problem what we would like to use.

We can implement it in the same way, but with the same limitations:

typedef struct {
    person people[CAPACITY];
    int size;
} stack;

Here the size is enough: people[size] is the next free place (push) and people[size - 1] is the one on top (pop)
(the working version, with a linked list instead of an array: extra/stack.c)

3. Dictionaries, dictionaries are also ADTS, we can visualise the dictionary as say a table with two columns of words and definitions right next to each word
It is similar to what we defined before, a phonebook, holding names and numbers of different people.
We may abstract it even further away to the notion of keys and values

If we want to associate some value with another, key-value pair, a dictionary would be our go-to type
We still have to consider different implementation possibilities since a dictionary can also be implemented in different ways
some ways may be faster than other, some may be more efficient in managing new data coming in, and so on
(hashmap.c and trie.c are two of these ways, and bst.c would work too)
*/

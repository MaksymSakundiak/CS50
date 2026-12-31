#include <stdio.h>
#include <cs50.h>

int main(void)
{

    int scores[3];
    // Now to initialize some values inside this array, we write:

    // Now this is a bit repetitive, so we can instead use a for loop to abstract away
    // scores[0] = get_int("score1: \n");
    // scores[1] = get_int("score2: \n");
    // scores[2] = get_int("score3: \n");

    // Additionally we can initialize an array as follows:

    // int scores[] = {72, 73, 33}; (don't need to specify the size because the compiler can infer it).

    // Using a for loop:

    for (int i = 0; i < 3; i++)
    {
        int f = i + 1;
        scores[i] = get_int("Score%i: \n", f);
    }

    // We are still using # 3 in both places which is manually coded, but essentially the same concept

    // So we can do:

    const int N = 3; // constants are conventionally capitalized
    int scoresalt[N];

    for (int i = 0; i < N; i++)
    {
        scoresalt[i] = get_int("Score: \n");
    }

    printf("average: %f\n", (scores[0] + scores[1] + scores[2]) / (float)3);
    // average: 59.333332

    printf("average (alt): %f\n", (scoresalt[0] + scoresalt[1] + scoresalt[2]) / (float)N);
}

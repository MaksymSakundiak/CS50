As for any image we see, it has a certain resolution

By resolution we mean how many pixels(0s and 1s) there are in the horizontal and vertical directions, the larger the resolution the less noticible the # of pixels used becomes(provide examples...).

Similarly we can represent different colours using numbers, more precisely, we will use base-16 system (known to us systems are base-2 > binary, and decimal -> 0 1 2 3 4 5 6 7 8 9 base-10).

(Hexadecimal) Base-16 adds in 6 letters of the alphabet:

0 1 2 3 4 5 6 7 8 9 a b c d e f

Earlier we introduced the RGB(red, green, blue) which also uses numbers and letter to represent different colours.

e.g.

White: ffffff: R: 255, G: 255, B: 255
Black: 000000: R: 0, G: 0, B: 0

As we see here, using 8 bits, we can possible represent them in 256 diffrent ways (0-255), 2^8.

In base-16 we have 16^0 = 1, 16^1 = 16, columns of value 1 and 16 are the first ones

So: 16 1
0 0

One in Hexadecimal can be represented as:

     16 1
     0  1
            => 16*0 + 1*1 = 1

2:
16 1
0 2

3:
16 1
0 3
...

9:
16 1
0 9

Now in decimal, we would carry the one over to represent 10
In Hexadecimal, we can keep goign:

10:
16 1
0 A

11:
16 1
0 B

...

15:
16 1
0 F

16:
16 1
1 0

And so on....
All the way up do F F where we would introduce another "decimal place"

255:
16 1
F F
=> 16*15 + 1*15 = 255

256:
256(16^2) 16 1
1 0 0

Why use hexadecimal?

Well using only 1 hexidecimal digit, we can represent up to 4 bits, that is F = 15 and 1 1 1 1 = 8*1 + 4*1 + 2*1 + 1*1 = 15. But the most common and convenient unit of measure is 8 bits or 1 byte, 2 blocks of 4 bits or 2 hexadecimal digits
So F F = 1111 1111 = 128*1 64*1 32*1 16*1 8*1 4*1 2*1 1*1 = 255.

So for these reasons(as we can represent 4 bits using 1§ hexadecimal digit) the world tends to prefer using base-16 when talking about colours and memory as well

Though if we were to represent blocks of memory in terms of bits and place these hexadecimal digits on a stick of memory and view it as a grid, it would be
0 1 2 3 4 5 6 7
8 9 a b c d f e
10 ...
it still might ambiguous what number do we mean by 10, is it ten or sixteen?

So the convention is to put 0x in front of these numbers to signify that they are in base-16:

0x0 0x1 0x2 0x3 0x4 0x5 0x6 0x7
0x8 0x9 0xa 0xb 0xc 0xd 0xf 0xe
0x10

So now 0x10 is definitely 16, since we know that it is hexadecimal and we compute 16*1 + 1*0 = 16, so we get 16.

# Pictures, pixels and hexadecimal

## Resolution

As for any image we see, it has a certain resolution.

By resolution we mean how many pixels (tiny dots, each of them stored as 0s and 1s) there are in the horizontal and vertical directions. The larger the resolution, the less noticeable the individual pixels become.

Examples, with 24 bits (3 bytes) per pixel:

| Resolution            | Pixels    | Memory                         |
| --------------------- | --------- | ------------------------------ |
| 16 × 16 (an icon)     | 256       | 768 bytes                      |
| 128 × 128             | 16,384    | 49,152 bytes (about 49 KB)     |
| 1920 × 1080 (Full HD) | 2,073,600 | 6,220,800 bytes (about 6.2 MB) |
| 3840 × 2160 (4K)      | 8,294,400 | 24,883,200 bytes (about 25 MB) |

(Files such as .jpg and .png are smaller than that, because they are compressed.)

One picture in six resolutions, to click on: https://maksymsakundiak.github.io/CS50/Week4git/#pixels

## Colours

Similarly we can represent different colours using numbers. More precisely, we will use the base-16 system (the systems known to us are binary, base-2: 0 1, and decimal, base-10: 0 1 2 3 4 5 6 7 8 9).

(Hexadecimal) Base-16 adds in 6 letters of the alphabet:

```
0 1 2 3 4 5 6 7 8 9 a b c d e f
```

Upper or lower case doesn't matter: `ff` and `FF` are the same number.

Earlier we introduced RGB (red, green, blue), which also uses numbers and letters to represent different colours: 2 hexadecimal digits for each of the three.

e.g.

| Colour | Code   | R   | G   | B   |
| ------ | ------ | --- | --- | --- |
| White  | ffffff | 255 | 255 | 255 |
| Black  | 000000 | 0   | 0   | 0   |
| Red    | ff0000 | 255 | 0   | 0   |

As we see here, using 8 bits, we can represent each of R, G and B in 256 different ways (0-255), 2^8. All three together take 24 bits, that makes 2^24 = 16,777,216 colours.

## Counting in hexadecimal

In base-16 we have 16^0 = 1, 16^1 = 16, so the first two columns have the values 16 and 1.

```
      16  1
 0:    0  0
 1:    0  1    => 16*0 + 1*1 = 1
 2:    0  2
 3:    0  3
      ...
 9:    0  9
```

Now in decimal, we would carry the one over to represent 10.
In hexadecimal, we can keep going:

```
      16  1
10:    0  A
11:    0  B
      ...
15:    0  F
16:    1  0    => 16*1 + 1*0 = 16
```

And so on...
All the way up to F F, where we would introduce another "place" (column):

```
      256 (16^2)  16  1
255:   0           F  F    => 16*15 + 1*15 = 255
256:   1           0  0    => 256*1 + 16*0 + 1*0 = 256
```

## Why use hexadecimal?

Well, 1 hexadecimal digit represents exactly 4 bits, that is F = 15 and 1111 = 8*1 + 4*1 + 2*1 + 1*1 = 15. But the most common and convenient unit of measure is 8 bits or 1 byte: 2 blocks of 4 bits, or 2 hexadecimal digits.

So FF = 1111 1111 = 128*1 + 64*1 + 32*1 + 16*1 + 8*1 + 4*1 + 2*1 + 1*1 = 255.

So for this reason (we can represent 4 bits using 1 hexadecimal digit) the world tends to prefer using base-16 when talking about colours, and about memory as well.

## Memory addresses

If we number the bytes of a stick of memory with hexadecimal digits and view it as a grid, it would be:

```
 0  1  2  3  4  5  6  7
 8  9  a  b  c  d  e  f
10 ...
```

It might still be ambiguous what number we mean by 10: is it ten or sixteen?

So the convention is to put 0x in front of these numbers to signify that they are in base-16:

```
0x0   0x1  0x2  0x3  0x4  0x5  0x6  0x7
0x8   0x9  0xa  0xb  0xc  0xd  0xe  0xf
0x10  ...
```

So now 0x10 is definitely 16, since we know that it is hexadecimal and we compute 16*1 + 1*0 = 16.

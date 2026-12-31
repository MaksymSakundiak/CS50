/*
Buffer - is a chunk of memory(or more specifically an array) that is of a FINITE SIZE and stores bytes of some stuff for a short time,
usually on the way from one place to another

In the context of a video player: it is an ARRAY that stores THE NEXT FEW BYTES OF A VIDEO
And ideally when we press "play" those bytes will keep getting downloaded and added to that buffer
If we watch faster than it downloads, the buffer runs empty and the video stops("buffering")

In cp.c, the 1 byte b is the buffer: from the first file into b, from b into the second file

Putting more into a buffer than fits is a buffer overflow(see swapP.c)

*/

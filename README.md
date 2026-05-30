# File Compression and Decompression

## Overview
This project implements file compression and decompression using the Huffman Coding algorithm. Huffman coding is a lossless compression technique that reduces file size by assigning shorter binary codes to frequently occurring characters and longer codes to less frequent characters.

## Features
- Lossless file compression
- Decompression to recover the original file
- Huffman tree construction based on character frequency
- Efficient encoding and decoding

## Algorithm
The project uses the Huffman Coding algorithm:
1. Calculate frequency of each character in the file.
2. Build a Huffman Tree using a priority queue (min heap).
3. Generate binary codes by traversing the tree.
4. Encode the file using these codes to compress it.
5. Decode the encoded data using the same tree to reconstruct the original file.

## Technologies Used
- C++
- Data Structures: Binary Tree, Priority Queue, Hash Map


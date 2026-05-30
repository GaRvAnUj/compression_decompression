#include <iostream>
#include <fstream>
#include <queue>
#include <unordered_map>
#include <string>
#include <bitset>
using namespace std;

struct Node
{
    char data;
    int freq;
    Node *left, *right;

    Node(char data, int freq)
    {
        this->data = data;
        this->freq = freq;
        left = right = NULL;
    }
};

struct compare
{
    bool operator()(Node* l, Node* r)
    {
        return l->freq > r->freq;
    }
};

void generateCodes(Node* root, string code, unordered_map<char,string> &huffmanCode)
{
    if (!root)
        return;

    if (!root->left && !root->right)
        huffmanCode[root->data] = code;

    generateCodes(root->left, code + "0", huffmanCode);
    generateCodes(root->right, code + "1", huffmanCode);
}

Node* buildTree(string text)
{
    unordered_map<char,int> freq;

    for(char ch : text)
        freq[ch]++;

    priority_queue<Node*, vector<Node*>, compare> pq;

    for(auto pair : freq)
        pq.push(new Node(pair.first, pair.second));

    while(pq.size() != 1)
    {
        Node *left = pq.top(); pq.pop();
        Node *right = pq.top(); pq.pop();

        Node* node = new Node('\0', left->freq + right->freq);

        node->left = left;
        node->right = right;

        pq.push(node);
    }

    return pq.top();
}

string encodeText(string text, unordered_map<char,string> codes)
{
    string encoded="";

    for(char ch : text)
        encoded += codes[ch];

    return encoded;
}

string decodeText(Node* root, string encoded)
{
    string decoded="";
    Node* curr=root;

    for(char bit : encoded)
    {
        if(bit=='0')
            curr=curr->left;
        else
            curr=curr->right;

        if(!curr->left && !curr->right)
        {
            decoded += curr->data;
            curr=root;
        }
    }

    return decoded;
}

// Save the tree structure to file (needed for decompression)
void saveTree(Node* root, ofstream& out)
{
    if (!root) return;
    
    if (!root->left && !root->right) {
        // Leaf node: store a marker and the character
        out.put('1');
        out.put(root->data);
    } else {
        // Internal node: store marker and recurse
        out.put('0');
        saveTree(root->left, out);
        saveTree(root->right, out);
    }
}

// Load the tree from file
Node* loadTree(ifstream& in)
{
    char marker;
    in.get(marker);
    
    if (marker == '1') {
        // Leaf node
        char data;
        in.get(data);
        return new Node(data, 0);
    } else if (marker == '0') {
        // Internal node
        Node* left = loadTree(in);
        Node* right = loadTree(in);
        Node* node = new Node('\0', 0);
        node->left = left;
        node->right = right;
        return node;
    }
    return NULL;
}

void compressFile(string inputFile, string outputFile)
{
    ifstream in(inputFile, ios::binary);
    if (!in) {
        cout << "Error: Cannot open input file" << endl;
        return;
    }

    string text((istreambuf_iterator<char>(in)), istreambuf_iterator<char>());
    in.close();

    Node* root = buildTree(text);

    unordered_map<char, string> codes;
    generateCodes(root, "", codes);

    string encoded = encodeText(text, codes);

    // Write compressed data
    ofstream out(outputFile, ios::binary);
    
    // Save the tree first
    saveTree(root, out);
    
    // Save the number of bits in the encoded string
    int bitCount = encoded.length();
    out.write(reinterpret_cast<const char*>(&bitCount), sizeof(bitCount));
    
    // Pack bits into bytes and write
    for (size_t i = 0; i < encoded.length(); i += 8) {
        bitset<8> bits;
        for (int j = 0; j < 8 && i + j < encoded.length(); j++) {
            bits[7 - j] = (encoded[i + j] == '1');
        }
        unsigned char byte = static_cast<unsigned char>(bits.to_ulong());
        out.put(byte);
    }
    
    out.close();
    cout << "Compression complete!" << endl;
}

void decompressFile(string inputFile, string outputFile)
{
    ifstream in(inputFile, ios::binary);
    if (!in) {
        cout << "Error: Cannot open input file" << endl;
        return;
    }

    // Load the tree
    Node* root = loadTree(in);
    
    // Read bit count
    int bitCount;
    in.read(reinterpret_cast<char*>(&bitCount), sizeof(bitCount));
    
    // Read and reconstruct the bit string
    string encoded = "";
    char byte;
    while (in.get(byte) && encoded.length() < bitCount) {
        bitset<8> bits(static_cast<unsigned char>(byte));
        for (int j = 7; j >= 0 && encoded.length() < bitCount; j--) {
            encoded += (bits[j] ? '1' : '0');
        }
    }
    
    in.close();

    // Decode
    string decoded = decodeText(root, encoded);

    // Write decompressed data
    ofstream out(outputFile, ios::binary);
    out << decoded;
    out.close();
    
    cout << "Decompression complete!" << endl;
}

int main(int argc, char* argv[])
{
    if (argc < 4)
    {
        cout << "Usage:\n";
        cout << "  huffman.exe compress input.txt output.huff\n";
        cout << "  huffman.exe decompress input.huff output.txt\n";
        return 0;
    }

    string mode = argv[1];
    string input = argv[2];
    string output = argv[3];

    if (mode == "compress")
        compressFile(input, output);
    else if (mode == "decompress")
        decompressFile(input, output);
    else
        cout << "Invalid mode. Use 'compress' or 'decompress'" << endl;

    return 0;
}

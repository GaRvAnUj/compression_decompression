from flask import Flask, render_template, request, send_file
import os
import subprocess

app = Flask(__name__)

# Create necessary directories if they don't exist
os.makedirs("uploads", exist_ok=True)
os.makedirs("compressed", exist_ok=True)
os.makedirs("decompressed", exist_ok=True)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/compress", methods=["POST"])
def compress():
    if "file" not in request.files:
        return "No file uploaded", 400
    
    file = request.files["file"]
    if file.filename == "":
        return "No file selected", 400
    
    # Save uploaded file
    input_path = os.path.join("uploads", file.filename)
    file.save(input_path)
    
    # Generate output filename (add .huff extension)
    output_filename = file.filename + ".huff"
    output_path = os.path.join("compressed", output_filename)
    
    # Run compression
    try:
        if os.name == 'nt':
            result = subprocess.run(["./huffman.exe", "compress", input_path, output_path], 
                                  capture_output=True, text=True, check=True)
        else:
            result = subprocess.run(["./huffman", "compress", input_path, output_path], 
                                  capture_output=True, text=True, check=True)
        
        return send_file(output_path, as_attachment=True, download_name=output_filename)
    
    except subprocess.CalledProcessError as e:
        return f"Compression failed: {e.stderr}", 500

@app.route("/decompress", methods=["POST"])
def decompress():
    if "file" not in request.files:
        return "No file uploaded", 400
    
    file = request.files["file"]
    if file.filename == "":
        return "No file selected", 400
    
    # Save uploaded file
    input_path = os.path.join("uploads", file.filename)
    file.save(input_path)
    
    # Get original filename without .huff extension
    if file.filename.endswith('.huff'):
        original_name = file.filename[:-5]  # Remove .huff
    else:
        original_name = file.filename + "_decompressed"
    
    # IMPORTANT: Preserve the original file extension
    # Check if the original had an extension
    if '.' in original_name:
        # Keep original extension
        output_filename = original_name
    else:
        # No extension found, default to .bin for binary files
        output_filename = original_name + ".bin"
    
    output_path = os.path.join("decompressed", output_filename)
    
    # Run decompression
    try:
        if os.name == 'nt':
            result = subprocess.run(["./huffman.exe", "decompress", input_path, output_path],
                                  capture_output=True, text=True, check=True)
        else:
            result = subprocess.run(["./huffman", "decompress", input_path, output_path],
                                  capture_output=True, text=True, check=True)
        
        return send_file(output_path, as_attachment=True, download_name=output_filename)
    
    except subprocess.CalledProcessError as e:
        return f"Decompression failed: {e.stderr}", 500

if __name__ == "__main__":
    app.run(debug=True)
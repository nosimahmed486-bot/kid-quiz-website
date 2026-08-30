// Replace the extractTextFromFile function with this:

async function extractTextFromFile(filePath, fileType) {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        
        if (fileType === 'application/pdf') {
            const pdfData = await pdfParse(fileBuffer);
            return pdfData.text;
        } 
        else if (fileType.startsWith('image/')) {
            try {
                console.log('📸 Processing image...');
                const result = await Tesseract.recognize(fileBuffer, 'eng', {
                    logger: m => console.log(m)
                });
                console.log('✅ Image processed successfully');
                return result.data.text;
            } catch (ocrError) {
                console.error('OCR Error:', ocrError);
                // Fallback: return a message that image text couldn't be read
                return "This image contains text that couldn't be read. Please try a clearer image or use a text file.";
            }
        }
        else {
            return fileBuffer.toString('utf-8');
        }
    } catch (error) {
        console.error('Error extracting text:', error);
        throw new Error('Could not read your file. Please try again.');
    }
}
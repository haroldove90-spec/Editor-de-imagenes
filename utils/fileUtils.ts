
import { Part } from "@google/genai";

/**
 * Converts a File object to a base64 string.
 * @param file The file to convert.
 * @returns A promise that resolves to the base64 encoded string of the file.
 */
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      // result is a data URL (e.g., "data:image/jpeg;base64,L...")
      // We only need the part after the comma.
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = (error) => reject(error);
  });
};


/**
 * Converts a File object to a Gemini Part object.
 * @param file The file to convert.
 * @returns A promise that resolves to a Gemini Part object.
 */
export const fileToGenerativePart = async (file: File): Promise<Part> => {
    const base64Data = await fileToBase64(file);
    return {
        inlineData: {
            data: base64Data,
            mimeType: file.type,
        },
    };
};

import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPEN_AI_KEY! });

export interface GeneratedImage {
    url?: string;
    data?: Buffer;
}

export async function generateImage(prompt: string): Promise<GeneratedImage> {
    const response = await openai.images.generate({
        model: "gpt-image-1",
        prompt,
        n: 1,
        size: "1024x1024",
    });

    const image = response.data?.at(0);
    if (!image) {
        throw new Error("No image data returned from OpenAI.");
    }

    if (typeof image.url === "string") {
        return { url: image.url };
    }

    if (typeof image.b64_json === "string") {
        return { data: Buffer.from(image.b64_json, "base64") };
    }

    throw new Error("OpenAI returned an unsupported image format.");
}

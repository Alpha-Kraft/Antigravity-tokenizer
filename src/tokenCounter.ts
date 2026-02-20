import { encode } from 'gpt-3-encoder';

export class TokenCounter {
    public static count(text: string): number {
        const encoded = encode(text);
        return encoded.length;
    }
}

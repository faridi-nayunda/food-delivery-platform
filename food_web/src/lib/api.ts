export const API = {
    // This is a placeholder since we mainly use GraphQL.
    // If you add REST endpoints (like file uploads), add them here.
    BASE_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8002/api/',
    UPLOAD: (folder: string) => `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8002/api/'}upload/${folder}/`,
};

/** Error from a failed request; `status` is the HTTP status (0 without a response). */
export class HttpError extends Error {
    constructor(
        message: string,
        public status: number,
    ) {
        super(message);
    }
}

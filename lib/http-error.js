export class HttpError extends Error {
    constructor(status, message, extras = {}) {
        super(message);
        this.status = status;
        Object.assign(this, extras);
    }
}

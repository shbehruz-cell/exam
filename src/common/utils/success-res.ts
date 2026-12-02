export function successRes<T>(
    data: T,
    message: string = 'muvaffaqiyatli',
) {
    return {
        success: true,
        message,
        data,
    };
}
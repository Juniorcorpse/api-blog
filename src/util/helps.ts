export const coverToUrl = (converName: string) =>{
    return converName ? `${process.env.BASE_URL}/images/covers/${converName}` : '';
}
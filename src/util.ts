export function filterArray<T>(array:T[], condition:(item:T)=>boolean) {
  let i = 0;
  while (i < array.length) {
    if (condition(array[i])) {
      i++;
    }
    else {
      array.splice(i, 1);
    }
  }
}


export function throwError(): never {
  throw Error;
}
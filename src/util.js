export function filterArray(array, condition) {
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
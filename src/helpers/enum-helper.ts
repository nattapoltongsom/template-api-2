export function isValidEnumValue<T extends Record<string, string>>(enumObj: T, input: string): input is T[keyof T] {
  return Object.values(enumObj).includes(input.toLowerCase() as T[keyof T]);
}

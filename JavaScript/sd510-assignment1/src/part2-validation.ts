// Part 2: Checking data you did not create (Unit 1, Lesson 3)
// Do not use any, and do not use type assertions (as). Check the values with typeof,
// in, and the type guards you write.

import type { Book, Genre, Location } from './library-api.ts';

// Returns true if value is one of the four genres: 'fiction', 'science', 'history', 'technology'.
export function isGenre(value: unknown): value is Genre {
  return (typeof value === 'string' && ['fiction', 'science', 'history', 'technology'].includes(value));
}

// Returns true if value is an object (not null) with a string shelf and a number floor.
export function isLocation(value: unknown): value is Location {
  return (
    typeof value === 'object' && value !== null &&
    'shelf' in value && typeof value.shelf === 'string' &&
    'floor' in value && typeof value.floor === 'number'
  );
}

// Returns true if value has every property of a Book with the right type:
//   isbn, title and author are strings; genre is a Genre; year and copies are numbers.
// location is optional: the record is valid if it has no location property,
// or if its location passes isLocation. (A location of null is not valid.)
export function isBook(value: unknown): value is Book {
  return (
    typeof value === 'object' && value !== null &&
    'isbn' in value && typeof value.isbn === 'string' &&
    'title' in value && typeof value.title === 'string' &&
    'author' in value && typeof value.author === 'string' &&
    'genre' in value && typeof value.genre === 'string' && ['fiction', 'science', 'history', 'technology'].includes(value.genre) &&
    'year' in value && typeof value.year === 'number' &&
    'copies' in value && typeof value.copies === 'number' && 
    (!('location' in value) || ('location' in value && isLocation(value.location)))
  );
}

// Returns only the records that are valid books, in the same order.
export function validBooks(records: unknown[]): Book[] {
  return records.filter(record => isBook(record));
}

// Returns a message for a value caught by catch (error), which has the type unknown:
//   an Error            -> its message
//   a string            -> the string itself
//   anything else       -> 'Unknown error'
export function errorMessage(error: unknown): string {
  return (error instanceof Error? error.message : typeof error === 'string'? error : 'Unknown error');
}

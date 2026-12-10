import {describe,it,expect} from 'vitest';
import {parseCsv,uniqueNames,poolFingerprint} from './raffle';

describe('CSV name column selection',()=>{
 it('parses quoted names with ordinary Name header',()=>expect(parseCsv('Name,Email\n"Doe, Jane",a@b.com\nAlex,c@d.com')).toEqual(['Doe, Jane','Alex']));
 it('handles single-column CSV without headers',()=>expect(parseCsv('Alice\nBob')).toEqual(['Alice','Bob']));
 it('handles Name header with 60 rows',()=>{const data='Name\r\n'+Array.from({length:60},(_,i)=>`Person ${i+1}`).join('\r\n');expect(parseCsv(data)).toHaveLength(60)});
 it('handles semicolon files',()=>expect(parseCsv('Name;Email\nAlice;a@b.com')).toEqual(['Alice']));
 it('handles tab-delimited files',()=>expect(parseCsv('Entry\tClient Name\n1\tAlex Smith\n2\tJamie Lee')).toEqual(['Alex Smith','Jamie Lee']));
 it('selects Client Name instead of Entry for JakeBarberStudio-shaped CSV',()=>{
  expect(parseCsv('Entry,Client Name\r\n1,Ace Example\r\n2,"Jamie, Jr."\r\n3,Maria Example')).toEqual(['Ace Example','Jamie, Jr.','Maria Example']);
 });
 it('prioritizes full name even if Entry appears first',()=>expect(parseCsv('Entry,Full Name\n1,Alice Example\n2,Bob Example')).toEqual(['Alice Example','Bob Example']));
 it('selects name when numeric IDs are present',()=>expect(parseCsv('Client ID,Participant Name\n101,Alice Example\n102,Bob Example')).toEqual(['Alice Example','Bob Example']));
 it('supports headerless numbered list with names in second column',()=>expect(parseCsv('1,Alice Example\n2,Bob Example')).toEqual(['Alice Example','Bob Example']));
 it('blocks numeric-only first columns in CSVs without name headers',()=>expect(()=>parseCsv('Entry,Order\n1,5\n2,6')).toThrow(/no recognized name column/i));
 it('blocks numeric-only data masquerading as names',()=>expect(()=>parseCsv('Name\n123\n456')).toThrow(/numeric-only/i));
 it('does not treat Entry header as person name',()=>expect(()=>parseCsv('Entry\n1\n2')).toThrow(/no recognized name column/i));
 it('preserves multiline quoted names',()=>expect(parseCsv('Client Name,Entry\n"Maria\nSantos",1')).toEqual(['Maria Santos']));
 it('handles UTF-8 BOM and whitespace',()=>expect(parseCsv('\uFEFFEntry,Client Name\n1,  Sample Name  ')).toEqual(['Sample Name']));
});

describe('raffle utility regressions',()=>{
 it('deduplicates normalized names',()=>expect(uniqueNames([' Alice ','alice','Bob']).accepted).toEqual(['Alice','Bob']));
 it('fingerprint ignores ordering',()=>expect(poolFingerprint(['a','b'])).toBe(poolFingerprint(['b','a'])));
});

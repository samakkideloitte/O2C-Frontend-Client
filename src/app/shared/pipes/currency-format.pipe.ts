import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'money', standalone: true })
export class MoneyPipe implements PipeTransform {
  transform(value: number | null | undefined, currency = 'INR'): string {
    if (value == null) return '';
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(value);
  }
}

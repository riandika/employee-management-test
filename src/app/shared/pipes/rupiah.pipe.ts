import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'rupiah',
})
export class RupiahPipe implements PipeTransform {
  transform(value: number | null | undefined, compact = false): string {
    const num = Number(value ?? 0);
    if (compact && num >= 1000 && num < 1_000_000) {
      return `Rp. ${Math.round(num / 1000)}k`;
    }
    const formatted = num.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `Rp. ${formatted}`;
  }
}

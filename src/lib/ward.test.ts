import { describe, it, expect } from 'vitest';
import { isInWard, outerRing, services, ward } from './ward';

describe('Ward geographic integrity', () => {
  it('uses the verified Johannesburg ward polygon, not an invented boundary', () => {
    expect(outerRing).toHaveLength(357);
    expect(outerRing[0]).toEqual([27.9964681862192, -26.0162877513424]);
  });
  it('recognises a point within the official ward boundary', () => {
    expect(isInWard([27.99, -26.03])).toBe(true);
  });
  it('does not classify central Johannesburg as Ward 115', () => {
    expect(isInWard([28.0473, -26.2041])).toBe(false);
  });
});
describe('Existing civic channels', () => {
  it('preserves private WhatsApp JOIN115 joining', () => {
    expect(ward.join).toBe('https://wa.me/27733554191?text=JOIN115');
  });
  it('keeps electricity reports on the official municipal channel', () => {
    expect(services.find(s => s.id === 'electricity')?.href).toBe('https://joburg.org.za/services_/electricity/Pages/log-a-fault.aspx');
  });
  it('keeps water reports on the official municipal channel', () => {
    expect(services.find(s => s.id === 'water')?.href).toBe('https://joburg.org.za/services_/waterandsanitation/Pages/log-a-fault.aspx');
  });
  it('keeps roads reports on the official municipal channel', () => {
    expect(services.find(s => s.id === 'roads')?.href).toBe('https://joburg.org.za/services_/Pages/Call%20Centre/Log-your-query.aspx');
  });
  it('keeps refuse reports on the official municipal channel', () => {
    expect(services.find(s => s.id === 'waste')?.href).toBe('https://joburg.org.za/services_/Pages/Call%20Centre/Log-your-query.aspx');
  });
  it('retains official address verification', () => {
    expect(ward.finder).toBe('https://arcg.is/jOKyf0');
  });
});
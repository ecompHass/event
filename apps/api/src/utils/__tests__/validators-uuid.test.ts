import { isValidUUID } from '../validators';

describe('UUID Validator', () => {
  describe('isValidUUID', () => {
    it('should validate correct UUID v4 format', () => {
      const validUUIDs = [
        '123e4567-e89b-12d3-a456-426614174000',
        '550e8400-e29b-41d4-a716-446655440000',
        'a1b2c3d4-e5f6-4789-ab12-cd3456789012'
      ];

      validUUIDs.forEach(uuid => {
        expect(isValidUUID(uuid)).toBe(true);
      });
    });

    it('should reject invalid UUID formats', () => {
      const invalidUUIDs = [
        'not-a-uuid',
        '123e4567-e89b-12d3-a456',
        '123e4567-e89b-12d3-a456-426614174000-extra',
        '123e4567e89b12d3a456426614174000',
        '123E4567-E89B-12D3-A456-426614174000-',
        '',
        'null',
        undefined,
        null
      ];

      invalidUUIDs.forEach(uuid => {
        expect(isValidUUID(uuid as string)).toBe(false);
      });
    });

    it('should handle edge cases', () => {
      expect(isValidUUID('00000000-0000-0000-0000-000000000000')).toBe(false); // Version 0
      expect(isValidUUID('123e4567-e89b-62d3-a456-426614174000')).toBe(false); // Invalid version
      expect(isValidUUID('123e4567-e89b-12d3-c456-426614174000')).toBe(false); // Invalid variant
    });

    it('should be case insensitive', () => {
      const mixedCase = '123E4567-e89b-12D3-A456-426614174000';
      const lowercase = '123e4567-e89b-12d3-a456-426614174000';
      
      expect(isValidUUID(mixedCase)).toBe(true);
      expect(isValidUUID(lowercase)).toBe(true);
    });
  });
});
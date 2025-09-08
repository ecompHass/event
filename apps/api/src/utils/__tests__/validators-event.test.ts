import { validateEventData } from '../validators';
import { CreateEventRequest } from '@event-platform/shared-types';

describe('Event Validators', () => {
  describe('validateEventData', () => {
    const validEventData: CreateEventRequest = {
      name: 'Culto de Jovens',
      date: '2024-12-25T19:00:00.000Z',
      location: 'Igreja Central, Rua das Flores, 123',
      description: 'Um culto especial para os jovens da comunidade com muitas atividades.'
    };

    it('should validate correct event data', () => {
      const result = validateEventData(validEventData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    describe('name validation', () => {
      it('should reject empty name', () => {
        const invalidData = { ...validEventData, name: '' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'name',
          message: 'Nome do evento é obrigatório'
        });
      });

      it('should reject name too short', () => {
        const invalidData = { ...validEventData, name: 'AB' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'name',
          message: 'Nome do evento deve ter pelo menos 3 caracteres'
        });
      });

      it('should reject name too long', () => {
        const invalidData = { ...validEventData, name: 'A'.repeat(256) };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'name',
          message: 'Nome do evento deve ter no máximo 255 caracteres'
        });
      });

      it('should accept name at minimum length', () => {
        const validData = { ...validEventData, name: 'ABC' };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });

      it('should accept name at maximum length', () => {
        const validData = { ...validEventData, name: 'A'.repeat(255) };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });
    });

    describe('date validation', () => {
      it('should reject empty date', () => {
        const invalidData = { ...validEventData, date: '' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'date',
          message: 'Data do evento é obrigatória'
        });
      });

      it('should reject invalid ISO date format', () => {
        const invalidData = { ...validEventData, date: 'invalid-date' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'date',
          message: 'Data do evento deve estar em formato ISO válido (YYYY-MM-DDTHH:mm:ss.sssZ)'
        });
      });

      it('should accept valid ISO date format', () => {
        const validData = { ...validEventData, date: '2024-12-25T19:00:00.000Z' };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });
    });

    describe('location validation', () => {
      it('should reject empty location', () => {
        const invalidData = { ...validEventData, location: '' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'location',
          message: 'Local do evento é obrigatório'
        });
      });

      it('should reject location too short', () => {
        const invalidData = { ...validEventData, location: 'ABCD' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'location',
          message: 'Local do evento deve ter pelo menos 5 caracteres'
        });
      });

      it('should reject location too long', () => {
        const invalidData = { ...validEventData, location: 'A'.repeat(501) };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'location',
          message: 'Local do evento deve ter no máximo 500 caracteres'
        });
      });

      it('should accept location at minimum length', () => {
        const validData = { ...validEventData, location: 'ABCDE' };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });

      it('should accept location at maximum length', () => {
        const validData = { ...validEventData, location: 'A'.repeat(500) };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });
    });

    describe('description validation', () => {
      it('should reject empty description', () => {
        const invalidData = { ...validEventData, description: '' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'description',
          message: 'Descrição do evento é obrigatória'
        });
      });

      it('should reject description too short', () => {
        const invalidData = { ...validEventData, description: 'Muito cur' };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'description',
          message: 'Descrição do evento deve ter pelo menos 10 caracteres'
        });
      });

      it('should reject description too long', () => {
        const invalidData = { ...validEventData, description: 'A'.repeat(2001) };
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'description',
          message: 'Descrição do evento deve ter no máximo 2000 caracteres'
        });
      });

      it('should accept description at minimum length', () => {
        const validData = { ...validEventData, description: 'A'.repeat(10) };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });

      it('should accept description at maximum length', () => {
        const validData = { ...validEventData, description: 'A'.repeat(2000) };
        const result = validateEventData(validData);
        
        expect(result.isValid).toBe(true);
      });
    });

    describe('multiple validation errors', () => {
      it('should return all validation errors', () => {
        const invalidData: CreateEventRequest = {
          name: 'A',
          date: '',
          location: 'AB',
          description: 'Short'
        };
        
        const result = validateEventData(invalidData);
        
        expect(result.isValid).toBe(false);
        expect(result.errors).toHaveLength(4);
        expect(result.errors).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ field: 'name' }),
            expect.objectContaining({ field: 'date' }),
            expect.objectContaining({ field: 'location' }),
            expect.objectContaining({ field: 'description' }),
          ])
        );
      });
    });

    describe('input sanitization', () => {
      it('should trim whitespace from fields', () => {
        const dataWithSpaces: CreateEventRequest = {
          name: '  Culto de Jovens  ',
          date: '2024-12-25T19:00:00.000Z',
          location: '  Igreja Central  ',
          description: '  Um culto especial para os jovens  '
        };
        
        const result = validateEventData(dataWithSpaces);
        
        expect(result.isValid).toBe(true);
      });

      it('should strip unknown fields', () => {
        const dataWithExtra: any = {
          ...validEventData,
          extraField: 'should be stripped',
          anotherExtra: 123
        };
        
        const result = validateEventData(dataWithExtra);
        
        expect(result.isValid).toBe(true);
      });
    });
  });
});
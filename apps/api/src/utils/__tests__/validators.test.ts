import { validateRegistrationData, validateLoginData, isValidEmail, isValidPassword } from '../validators';

describe('Validators', () => {
  describe('validateRegistrationData', () => {
    const validData = {
      email: 'test@example.com',
      password: 'TestPassword123!',
      name: 'Test User',
      phone: '11999999999'
    };

    it('should validate correct registration data', () => {
      const result = validateRegistrationData(validData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should validate registration data without optional phone', () => {
      const dataWithoutPhone = {
        email: 'test@example.com',
        password: 'TestPassword123!',
        name: 'Test User'
      };

      const result = validateRegistrationData(dataWithoutPhone);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    describe('email validation', () => {
      it('should reject invalid email format', () => {
        const invalidData = { ...validData, email: 'invalid-email' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'email',
          message: 'Email deve ter um formato válido'
        });
      });

      it('should reject empty email', () => {
        const invalidData = { ...validData, email: '' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'email',
          message: 'Email é obrigatório'
        });
      });

      it('should convert email to lowercase', () => {
        const dataWithUppercaseEmail = { ...validData, email: 'TEST@EXAMPLE.COM' };
        const result = validateRegistrationData(dataWithUppercaseEmail);

        expect(result.isValid).toBe(true);
      });
    });

    describe('password validation', () => {
      it('should reject passwords shorter than 8 characters', () => {
        const invalidData = { ...validData, password: 'Test1!' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha deve ter pelo menos 8 caracteres'
        });
      });

      it('should reject passwords longer than 128 characters', () => {
        const longPassword = 'A'.repeat(129) + '1!';
        const invalidData = { ...validData, password: longPassword };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha deve ter no máximo 128 caracteres'
        });
      });

      it('should reject passwords without lowercase letter', () => {
        const invalidData = { ...validData, password: 'TESTPASSWORD123!' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 símbolo (@$!%*?&)'
        });
      });

      it('should reject passwords without uppercase letter', () => {
        const invalidData = { ...validData, password: 'testpassword123!' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 símbolo (@$!%*?&)'
        });
      });

      it('should reject passwords without number', () => {
        const invalidData = { ...validData, password: 'TestPassword!' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 símbolo (@$!%*?&)'
        });
      });

      it('should reject passwords without special character', () => {
        const invalidData = { ...validData, password: 'TestPassword123' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha deve conter pelo menos: 1 letra minúscula, 1 maiúscula, 1 número e 1 símbolo (@$!%*?&)'
        });
      });

      it('should reject empty password', () => {
        const invalidData = { ...validData, password: '' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'password',
          message: 'Senha é obrigatória'
        });
      });
    });

    describe('name validation', () => {
      it('should reject names shorter than 2 characters', () => {
        const invalidData = { ...validData, name: 'A' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'name',
          message: 'Nome deve ter pelo menos 2 caracteres'
        });
      });

      it('should reject names longer than 100 characters', () => {
        const longName = 'A'.repeat(101);
        const invalidData = { ...validData, name: longName };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'name',
          message: 'Nome deve ter no máximo 100 caracteres'
        });
      });

      it('should reject empty name', () => {
        const invalidData = { ...validData, name: '' };
        const result = validateRegistrationData(invalidData);

        expect(result.isValid).toBe(false);
        expect(result.errors).toContainEqual({
          field: 'name',
          message: 'Nome é obrigatório'
        });
      });

      it('should trim whitespace from name', () => {
        const dataWithWhitespace = { ...validData, name: '  Test User  ' };
        const result = validateRegistrationData(dataWithWhitespace);

        expect(result.isValid).toBe(true);
      });
    });

    describe('phone validation', () => {
      it('should accept valid phone numbers', () => {
        const validPhones = [
          '11999999999',
          '+5511999999999',
          '1234567890',
          '+1234567890123'
        ];

        validPhones.forEach(phone => {
          const data = { ...validData, phone };
          const result = validateRegistrationData(data);
          expect(result.isValid).toBe(true);
        });
      });

      it('should reject invalid phone numbers', () => {
        const invalidPhones = [
          'abc123',
          '++123456789',
          'phone-number'
        ];

        invalidPhones.forEach(phone => {
          const data = { ...validData, phone };
          const result = validateRegistrationData(data);
          expect(result.isValid).toBe(false);
          expect(result.errors).toContainEqual({
            field: 'phone',
            message: 'Telefone deve ter um formato válido (ex: +5511999999999 ou 11999999999)'
          });
        });
      });

      it('should accept empty phone', () => {
        const dataWithEmptyPhone = { ...validData, phone: '' };
        const result = validateRegistrationData(dataWithEmptyPhone);

        expect(result.isValid).toBe(true);
      });
    });

    it('should return multiple validation errors', () => {
      const invalidData = {
        email: 'invalid-email',
        password: '123',
        name: 'A',
        phone: 'invalid-phone'
      };

      const result = validateRegistrationData(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(5); // email, password (2 errors), name, phone
    });
  });

  describe('validateLoginData', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'TestPassword123!'
    };

    it('should validate correct login data', () => {
      const result = validateLoginData(validLoginData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should reject invalid email format', () => {
      const invalidData = { ...validLoginData, email: 'invalid-email' };
      const result = validateLoginData(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'email',
        message: 'Email deve ter um formato válido'
      });
    });

    it('should reject empty email', () => {
      const invalidData = { ...validLoginData, email: '' };
      const result = validateLoginData(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'email',
        message: 'Email é obrigatório'
      });
    });

    it('should reject empty password', () => {
      const invalidData = { ...validLoginData, password: '' };
      const result = validateLoginData(invalidData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContainEqual({
        field: 'password',
        message: 'Senha é obrigatória'
      });
    });

    it('should convert email to lowercase', () => {
      const dataWithUppercaseEmail = { ...validLoginData, email: 'TEST@EXAMPLE.COM' };
      const result = validateLoginData(dataWithUppercaseEmail);

      expect(result.isValid).toBe(true);
    });
  });

  describe('isValidEmail', () => {
    it('should validate correct email formats', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'test+tag@example.org',
        'user123@test-domain.com'
      ];

      validEmails.forEach(email => {
        expect(isValidEmail(email)).toBe(true);
      });
    });

    it('should reject invalid email formats', () => {
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'user@domain',
        'user.domain.com',
        ''
      ];

      invalidEmails.forEach(email => {
        expect(isValidEmail(email)).toBe(false);
      });
    });
  });

  describe('isValidPassword', () => {
    it('should validate strong passwords', () => {
      const validPasswords = [
        'MyStr0ng@Password',
        'Complex$123Pass',
        'Test123@Pass',
        'Secure&Pass1'
      ];

      validPasswords.forEach(password => {
        expect(isValidPassword(password)).toBe(true);
      });
    });

    it('should reject weak passwords', () => {
      const invalidPasswords = [
        'password',           // no uppercase, number, symbol
        'PASSWORD',           // no lowercase, number, symbol
        '12345678',          // no letters, symbol
        '!@#$%^&*',          // no letters, numbers
        'Test123',           // no symbol, too short
        'testpassword!',     // no uppercase, number
        'TESTPASSWORD!',     // no lowercase, number
        'TestPassword',      // no number, symbol
        'Test1!'             // too short
      ];

      invalidPasswords.forEach(password => {
        expect(isValidPassword(password)).toBe(false);
      });
    });
  });
});
// jest.config.js
module.exports = {
  testEnvironment: 'node',
  testPathIgnorePatterns: [
    '<rootDir>/dist/',
    '<rootDir>/builds/',
    '<rootDir>/node_modules/',
    '<rootDir>/public/',
  ],
};

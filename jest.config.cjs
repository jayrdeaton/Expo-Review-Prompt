module.exports = require('@infinitetoken/jest-config/react-native')({
  moduleNameMapper: {
    '^react-native$': '<rootDir>/src/__mocks__/react-native.ts',
    '^@react-native-async-storage/async-storage$': '<rootDir>/src/__mocks__/async-storage.ts',
    '^expo$': '<rootDir>/src/__mocks__/expo.ts',
    '^expo-constants$': '<rootDir>/src/__mocks__/expo-constants.ts'
  }
})

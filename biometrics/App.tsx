import * as LocalAuthentication from 'expo-local-authentication';
import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, Alert, Platform } from 'react-native';

interface BiometricState {
  hasHardware: boolean;
  isEnrolled: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
  isLoading: boolean;
  isMounted: boolean;
}

export default function App(): React.JSX.Element {
  const [hasHardware, setHasHardware] = useState<boolean>(false);
  const [isEnrolled, setIsEnrolled] = useState<boolean>(false);
  const [supportedTypes, setSupportedTypes] = useState<LocalAuthentication.AuthenticationType[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMounted, setIsMounted] = useState<boolean>(true);

  useEffect(() => {
    checkBiometricSupport();
    
    // Fallback timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (isMounted && isLoading) {
        console.log('Biometric check timeout - forcing loading to stop');
        setIsLoading(false);
      }
    }, 5000); // 5 second timeout
    
    return () => {
      setIsMounted(false);
      clearTimeout(timeout);
    };
  }, []); // checks if the device has biometric support once the app is mounted

  const checkBiometricSupport = async (): Promise<void> => {
    try {
      console.log('Starting biometric support check...');
      const hardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      console.log('Biometric check results:', { hardware, enrolled, types });
      
      if (isMounted) {
        setHasHardware(hardware);
        setIsEnrolled(enrolled);
        setSupportedTypes(types);
        setIsLoading(false);
        console.log('Biometric support check completed');
      }
    } catch (error) {
      console.error('Error checking biometric support:', error);
      if (isMounted) {
        setHasHardware(false);
        setIsEnrolled(false);
        setSupportedTypes([]);
        setIsLoading(false);
      }
    }
  };

  const authenticateWithFingerprint = async (): Promise<void> => {
    try {
      // Check if fingerprint is supported - recheck to avoid race condition
      const currentTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const hasFingerprint = currentTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT);
      if (!hasFingerprint) {
        Alert.alert('Not Supported', 'Fingerprint authentication is not available on this device.');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Place your finger on the fingerprint sensor',
        cancelLabel: 'Cancel',
        disableDeviceFallback: true, // This forces biometric authentication only
        fallbackLabel: 'Use Passcode', // MAY HAVE TO REMOVE THIS
      });
      
      if (result.success) {
        Alert.alert('Success', 'Fingerprint authentication successful!');
      } else {
        Alert.alert('Authentication Failed', 'Fingerprint authentication failed or was cancelled.');
      }
    } catch (error) {
      console.error('Fingerprint authentication error:', error);
      Alert.alert('Error', 'An error occurred during fingerprint authentication.');
    }
  };

  const authenticateWithFaceID = async (): Promise<void> => {
    try {
      // Check if Face ID is supported - recheck to avoid race condition
      const currentTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      const hasFaceID = currentTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
      if (!hasFaceID) {
        Alert.alert('Not Supported', 'Face ID authentication is not available on this device.');
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Look at the camera to authenticate with Face ID',
        cancelLabel: 'Cancel',
        disableDeviceFallback: true, // Force biometric authentication only
        fallbackLabel: 'Use Passcode', // MAY HAVE TO REMOVE THIS
      });
      
      if (result.success) {
        Alert.alert('Success', 'Face ID authentication successful!');
      } else {
        Alert.alert('Authentication Failed', 'Face ID authentication failed or was cancelled.');
      }
    } catch (error) {
      console.error('Face ID authentication error:', error);
      Alert.alert('Error', 'An error occurred during Face ID authentication.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose Authentication Method</Text>
      
      <View style={styles.buttonContainer}>
        <Button 
          title="Authenticate with Fingerprint" 
          onPress={authenticateWithFingerprint}
          disabled={!hasHardware || !isEnrolled}
          accessibilityLabel="Authenticate using fingerprint sensor"
        />
      </View>
      
      <View style={styles.buttonContainer}>
        <Button 
          title="Authenticate with Face ID" 
          onPress={authenticateWithFaceID}
          disabled={!hasHardware || !isEnrolled}
          accessibilityLabel="Authenticate using Face ID camera"
        />
      </View>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusText}>Hardware Support: {hasHardware ? 'Yes' : 'No'}</Text>
        <Text style={styles.statusText}>Biometrics Enrolled: {isEnrolled ? 'Yes' : 'No'}</Text>
        <Text style={styles.statusText}>Supported Types: {supportedTypes.length > 0 ? supportedTypes.join(', ') : 'None'}</Text>
      </View>
      
      {!hasHardware && (
        <Text style={styles.warningText}>
          This device doesn't support biometric authentication.
        </Text>
      )}
      
      {hasHardware && !isEnrolled && (
        <Text style={styles.warningText}>
          Please set up biometric authentication in your device settings.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    textAlign: 'center',
    color: '#333',
  },
  buttonContainer: {
    marginVertical: 10,
    width: '100%',
    maxWidth: 300,
  },
  statusContainer: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    width: '100%',
    maxWidth: 300,
  },
  statusText: {
    fontSize: 14,
    marginVertical: 2,
    color: '#666',
  },
  warningText: {
    fontSize: 14,
    color: '#ff6b6b',
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
});

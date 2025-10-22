// src/services/authService.ts
import { tfacturaApiService } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Expected structure for the login API response
interface LoginResponse {
  message: {
    token: string; // Authentication token
  };
}

// Expected structure for the get_me API response
interface GetMeResponse {
  message: {
    modified_by: string;
    name: string; // User ID / DNI
    parent: string | null;
    creation: string;
    dni: string;
    modified: string;
    email: string;
    idx: number;
    parenttype: string | null;
    doctype: string;
    owner: string;
    docstatus: number;
    password?: string; // Consider if handling is needed
    cliente: string; // Full name
    parentfield: string | null;
  };
}


/**
 * Attempts user login via API.
 * Stores the token and basic user info upon success.
 * @param user - Username or DNI.
 * @param passwd - Password.
 * @returns The JWT token on successful login.
 * @throws Error with a descriptive message on failure.
 */
export const loginUser = async (user: string, passwd: string): Promise<string> => {
  try {
    const axiosInstance = tfacturaApiService['axiosInstance'];
    // Call the login endpoint
    const response = await axiosInstance.post<LoginResponse>( 
      '/tfactura_api.cuenta_usuario.login_account', 
      {
        user,
        passwd,
      }
    );

    // Extract token from response
    const token = response.data.message?.token;
    if (!token) {
      // Handle missing token case
      throw new Error('Authentication token not received.');
    }

    // Store token and user identifier for session persistence
    await AsyncStorage.setItem('userToken', token);
    await AsyncStorage.setItem('userInfo', JSON.stringify({ user }));

    console.log('Login successful, token stored.');
    return token; // Return the obtained token

  } catch (error: any) {
    console.error('Error in loginUser service:', error.response?.data || error.message);
    // Extract specific API error message if available
    const apiErrorMessage = error.response?.data?._server_messages || error.response?.data?.message || error.response?.data?.exception;
    let displayMessage = 'Login failed';
    if (apiErrorMessage) {
        try {
            // Attempt to parse if the error message is a JSON string
            const messages = JSON.parse(apiErrorMessage);
            displayMessage = messages[0]?.message || JSON.stringify(messages);
        } catch (e) {
            displayMessage = String(apiErrorMessage); // Use as string if not JSON
        }
    } else if (error.message) {
        displayMessage = error.message;
    }
    // Re-throw the error for the UI component to handle
    throw new Error(displayMessage);
  }
};

/**
 * Fetches authenticated user's data using the stored token.
 * @returns The 'message' object containing user data, or null if no token is found.
 * @throws Error if the API call fails or the token is invalid.
 */
export const getMe = async (): Promise<GetMeResponse['message'] | null> => {
     // Retrieve the stored token
     const token = await AsyncStorage.getItem('userToken');
     if (!token) {
       console.log('No token found for getMe.');
       return null; // Cannot proceed without a token
     }

     try {
       const axiosInstance = tfacturaApiService['axiosInstance'];
       const response = await axiosInstance.get<GetMeResponse>( 
         '/tfactura_api.cuenta_usuario.get_me', 
         {
           headers: {
             'tk': token,
           },
         }
       );

       console.log("User data fetched (getMe service):", response.data.message);

       // Store relevant user data (e.g., name, email) locally for easier access
       await AsyncStorage.setItem('userData', JSON.stringify({
           name: response.data.message.name,
           email: response.data.message.email,
           cliente: response.data.message.cliente,
           dni: response.data.message.dni,
       }));

       return response.data.message; // Return the full user data object

     } catch (error: any) {
       console.error('Error in getMe service:', error.response?.data || error.message);
       // Handle potential token invalidation (e.g., 401 Unauthorized, 403 Forbidden)
       if (error.response?.status === 401 || error.response?.status === 403) {
         console.warn('Invalid or expired token detected. Clearing session data...');
         // Clear stored session data
         await logoutUser();
         // Navigation to login screen might be needed here, potentially via global state/context
       }

       // Re-throw the error for the calling component
       const apiErrorMessage = error.response?.data?._server_messages || error.response?.data?.message || error.response?.data?.exception;
       throw new Error(apiErrorMessage ? String(apiErrorMessage) : 'Failed to fetch user data');
     }
};

/**
 * Clears user session data stored in AsyncStorage.
 */
export const logoutUser = async () => {
    try {
        // Remove items stored during login/session
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userInfo');
        await AsyncStorage.removeItem('userData');
        console.log('User logged out, session data cleared.');
    } catch (error) {
        console.error('Error during logout (clearing AsyncStorage):', error);
        // This error is usually not critical but log it for diagnostics
    }
};
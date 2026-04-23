#!/usr/bin/env python3
"""
Get YouTube Refresh Token
Run this script to get a permanent refresh token for video uploads.
"""
import os
import pickle
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request

SCOPES = ['https://www.googleapis.com/auth/youtube.upload']

def get_refresh_token():
    """Get refresh token via OAuth flow"""
    
    creds = None
    
    if os.path.exists('token.pickle'):
        with open('token.pickle', 'rb') as token:
            creds = pickle.load(token)
    
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            print("Refreshing expired credentials...")
            creds.refresh(Request())
        else:
            print("Starting OAuth flow...")
            flow = InstalledAppFlow.from_client_secrets_file(
                'config/client_secret.json', SCOPES)
            creds = flow.run_local_server(
                port=8080, 
                prompt='consent',
                authorization_prompt_message='Please visit this URL: {url}')
    
    with open('token.pickle', 'wb') as token:
        pickle.dump(creds, token)
    
    if creds.refresh_token:
        with open('config/refresh_token.txt', 'w') as f:
            f.write(creds.refresh_token)
        print(f"\nSUCCESS! Refresh Token saved to config/refresh_token.txt")
        print(f"Refresh Token: {creds.refresh_token}")
    else:
        print("No refresh token found")
        
    return creds

if __name__ == '__main__':
    print("YouTube Refresh Token Generator")
    print("=" * 40)
    print("\nThis will open a browser for OAuth authentication.\n")
    
    try:
        get_refresh_token()
    except Exception as e:
        print(f"Error: {e}")
        print("\nMake sure you have:")
        print("1. Created OAuth client credentials")
        print("2. Saved as config/client_secret.json")
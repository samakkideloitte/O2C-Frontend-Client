import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from './api.service';
import { AuthResponse, UserProfile } from '../models/api.models';

const TOKEN_KEY = 'o2c_token';
const USER_KEY = 'o2c_user';
const ROLE_MAP: Record<number, 'Customer' | 'Admin'> = { 0: 'Customer', 1: 'Admin' };

function normalizeRole(role: any): 'Customer' | 'Admin' {
  if (typeof role === 'number') return ROLE_MAP[role] ?? 'Customer';
  return role;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSignal = signal<UserProfile | null>(this.loadSavedUser());

  user = this.userSignal.asReadonly();
  isLoggedIn = computed(() => !!this.userSignal());
  isAdmin = computed(() => this.userSignal()?.role === 'Admin');

  constructor(private api: ApiService, private router: Router) {}

  /**
   * On app startup (or page refresh) we call GET /me to rehydrate the session.
   * If the token is stale or invalid the interceptor will catch the 401.
   */
  bootstrap(): Promise<void> {
    const token = this.getToken();
    if (!token) return Promise.resolve();

    return new Promise(resolve => {
      this.api.getMe().subscribe({
        next: profile => {
          profile.role = normalizeRole(profile.role);
          this.userSignal.set(profile);
          localStorage.setItem(USER_KEY, JSON.stringify(profile));
          resolve();
        },
        error: () => {
          // token is bad — clear everything
          this.clearSession();
          resolve();
        }
      });
    });
  }

  login(email: string, password: string): Promise<AuthResponse> {
    return new Promise((resolve, reject) => {
      this.api.login(email, password).subscribe({
        next: res => {
          this.saveSession(res);
          resolve(res);
        },
        error: err => reject(err)
      });
    });
  }

  register(email: string, password: string, fullName: string): Promise<AuthResponse> {
    return new Promise((resolve, reject) => {
      this.api.register(email, password, fullName).subscribe({
        next: res => {
          this.saveSession(res);
          resolve(res);
        },
        error: err => reject(err)
      });
    });
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    const profile: UserProfile = {
      id: '',
      email: res.email,
      fullName: res.fullName,
      role: normalizeRole(res.role)
    };
    localStorage.setItem(USER_KEY, JSON.stringify(profile));
    this.userSignal.set(profile);
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSignal.set(null);
  }

  private loadSavedUser(): UserProfile | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
}

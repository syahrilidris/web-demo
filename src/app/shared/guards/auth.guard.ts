import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { OpenMageService } from '../services/openmage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private openMageService: OpenMageService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | boolean {
    
    // Check if user is authenticated
    return this.openMageService.getIsAuthenticated()
      .pipe(
        take(1),
        map(isAuthenticated => {
          if (isAuthenticated) {
            // User is authenticated, allow access
            return true;
          } else {
            // User is not authenticated, redirect to signin
            console.warn('User not authenticated. Redirecting to signin page.');
            this.router.navigate(['/signin'], {
              queryParams: { returnUrl: state.url }
            });
            return false;
          }
        })
      );
  }
}


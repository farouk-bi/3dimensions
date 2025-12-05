import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { ProfileComponent } from './pages/profile/profile';
import { RecommendationComponent } from './pages/recommendation/recommendation';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'profile', component: ProfileComponent },
  { path: 'recommendation', component: RecommendationComponent },
  { path: '**', redirectTo: '' }
];

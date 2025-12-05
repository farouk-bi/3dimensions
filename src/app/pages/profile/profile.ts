import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class ProfileComponent {
  // Inclusion Checks
  checkInclusion1 = false;
  checkInclusion2 = false;
  checkInclusion3 = false;

  // Responsability Checks
  checkResponsability1 = false;
  checkResponsability2 = false;

  // Sustainability Checks
  checkSustainability1 = false;
  checkSustainability2 = false;

  // Getters for score calculation
  get score(): number {
    let s = 0;
    if (this.checkInclusion1) s++;
    if (this.checkInclusion2) s++;
    if (this.checkInclusion3) s++;
    if (this.checkResponsability1) s++;
    if (this.checkResponsability2) s++;
    if (this.checkSustainability1) s++;
    if (this.checkSustainability2) s++;
    return s;
  }

  get diagnosticStatus(): 'red' | 'yellow' | 'green' {
    const s = this.score;
    if (s >= 5) return 'green';
    if (s >= 2) return 'yellow';
    return 'red';
  }

  get statusText(): string {
    switch (this.diagnosticStatus) {
      case 'green': return 'Bravo ! Votre établissement est sur la bonne voie du NIRD.';
      case 'yellow': return 'Encourageant ! Quelques efforts encore pour un campus responsable.';
      default: return 'Tout reste à faire. Commencez par des actions simples !';
    }
  }

  save(): void {
    const state = {
      inc1: this.checkInclusion1,
      inc2: this.checkInclusion2,
      inc3: this.checkInclusion3,
      res1: this.checkResponsability1,
      res2: this.checkResponsability2,
      sus1: this.checkSustainability1,
      sus2: this.checkSustainability2
    };
    localStorage.setItem('nirdProfile', JSON.stringify(state));
  }

  ngOnInit(): void {
    const stored = localStorage.getItem('nirdProfile');
    if (stored) {
      try {
        const s = JSON.parse(stored);
        this.checkInclusion1 = !!s.inc1;
        this.checkInclusion2 = !!s.inc2;
        this.checkInclusion3 = !!s.inc3;
        this.checkResponsability1 = !!s.res1;
        this.checkResponsability2 = !!s.res2;
        this.checkSustainability1 = !!s.sus1;
        this.checkSustainability2 = !!s.sus2;
      } catch (e) {
        console.error('Error loading profile', e);
      }
    }
  }
}

import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-recommendation',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './recommendation.html',
  styleUrl: './recommendation.scss'
})
export class RecommendationComponent {
  // Priority flags
  needsInclusion = false;
  needsResponsability = false;
  needsSustainability = false;

  ngOnInit(): void {
    const stored = localStorage.getItem('nirdProfile');
    if (stored) {
      try {
        const s = JSON.parse(stored);

        // If checks are missing (false), user needs recommendation in that area.
        // Inclusion: If any of 3 checks is missing
        this.needsInclusion = !s.inc1 || !s.inc2 || !s.inc3;

        // Responsability: If any of 2 checks is missing
        this.needsResponsability = !s.res1 || !s.res2;

        // Sustainability: If any of 2 checks is missing
        this.needsSustainability = !s.sus1 || !s.sus2;

      } catch (e) {
        console.error('Error parsing profile', e);
      }
    } else {
      // If no profile, highlight everything or nothing? Let's highlight nothing by default, 
      // or maybe everything to encourage action. Let's go with defaults false (no priority) 
      // but maybe show a message "Faites le diagnostic pour voir vos priorités".
    }
  }
}

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Viewer3dComponent } from '../../shared/viewer3d/viewer3d';
import { Classroom3dComponent } from '../../shared/classroom3d/classroom3d';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [RouterLink, Viewer3dComponent, Classroom3dComponent],
})
export class HomeComponent {}

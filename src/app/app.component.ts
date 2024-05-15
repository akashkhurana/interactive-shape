import { CommonModule } from '@angular/common';
import { Component, signal, computed } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { RippleDirective } from './directives/ripple.directive';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule, RippleDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  animations: [
    trigger('gridFade', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('600ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('itemAnim', [
      transition('* => selected', [
        style({ transform: 'scale(0.8)', backgroundColor: 'transparent' }),
        animate('300ms cubic-bezier(0.34, 1.56, 0.64, 1)', style({ transform: 'scale(1)', backgroundColor: 'var(--success-color)' }))
      ]),
      transition('selected => *', [
        animate('200ms ease-out', style({ opacity: 0.5, transform: 'scale(0.95)' })),
        animate('100ms ease-in', style({ opacity: 1, transform: 'scale(1)' }))
      ])
    ])
  ]
})
export class AppComponent {
  title = 'interactive-shape';
  
  // Using Signals for state
  allData = signal<number[][]>([
    [1, 1, 1],
    [1, 1, 1],
    [1, 1, 1]
  ]);
  
  gridSize = signal<number>(3);
  orderOfSelection = signal<[number, number][]>([]);
  disableClick = signal<boolean>(false);

  // Computed signal to check if all available boxes (value 1) are selected (value 2)
  isComplete = computed(() => {
    return this.allData().flat().every(v => v === 2 || v === 0);
  });

  changeGridSize(size: number) {
    if (this.disableClick()) return;
    this.gridSize.set(size);
    this.resetGrid();
  }

  resetGrid() {
    const size = this.gridSize();
    const newData = Array.from({ length: size }, () => 
      Array.from({ length: size }, () => 1)
    );
    this.allData.set(newData);
    this.orderOfSelection.set([]);
    this.disableClick.set(false);
  }

  randomReplay() {
    if (this.disableClick()) return;
    
    // Reset and find all available boxes
    this.resetGrid();
    const available: [number, number][] = [];
    this.allData().forEach((row, rIdx) => {
      row.forEach((val, cIdx) => {
        if (val === 1) available.push([rIdx, cIdx]);
      });
    });

    // Shuffle the order
    const shuffled = available.sort(() => Math.random() - 0.5);
    
    // Mark all as selected (value 2) instantly or can we animate them? 
    // Let's mark them all and then deselect.
    const newData = this.allData().map(row => row.map(v => v === 1 ? 2 : v));
    this.allData.set(newData);
    this.orderOfSelection.set(shuffled);
    
    this.disableClick.set(true);
    setTimeout(async () => {
      await this.deselectBoxesInOrder();
      this.disableClick.set(false);
      this.orderOfSelection.set([]);
    }, 500);
  }

  async markAsSelected(i: number, j: number): Promise<void> {
    if (this.disableClick() || this.allData()[i][j] >= 2) return;

    // Update Signal immutably
    const newData = this.allData().map((row, rIdx) => 
      row.map((val, cIdx) => (rIdx === i && cIdx === j) ? val + 1 : val)
    );
    this.allData.set(newData);
    
    this.orderOfSelection.update(prev => [...prev, [i, j]]);

    if (this.isComplete()) {
      this.disableClick.set(true);
      await this.deselectBoxesInOrder();
      this.disableClick.set(false);
      this.orderOfSelection.set([]);
    }
  }

  private async deselectBoxesInOrder() {
    const selection = this.orderOfSelection();
    for (const [i, j] of selection) {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const newData = this.allData().map((row, rIdx) => 
        row.map((val, cIdx) => (rIdx === i && cIdx === j) ? val - 1 : val)
      );
      this.allData.set(newData);
    }
  }
}

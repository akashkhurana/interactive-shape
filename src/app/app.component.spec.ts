import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent, NoopAnimationsModule],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the new premium title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Interactive');
    expect(compiled.querySelector('h1 .accent')?.textContent).toContain('Shape');
  });

  it('should change grid size and reset state', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    
    app.changeGridSize(4);
    expect(app.gridSize()).toBe(4);
    expect(app.allData().length).toBe(4);
    expect(app.orderOfSelection().length).toBe(0);
  });

  it('should mark items as selected and then deselect in order', fakeAsync(() => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    
    // Reset to 3x3 for controlled test
    app.changeGridSize(3);
    
    // Select a cell
    app.markAsSelected(0, 0);
    expect(app.allData()[0][0]).toBe(2);
    expect(app.orderOfSelection()).toEqual([[0, 0]]);

    // Select all remaining (0,1), (0,2), (1,0), (2,0), (2,1), (2,2)
    // Note: (1,1) and (1,2) are 0 in the initial data
    const cellsToSelect: [number, number][] = [[0, 1], [0, 2], [2, 0], [2, 1], [2, 2]];
    cellsToSelect.forEach(([i, j]) => app.markAsSelected(i, j));

    expect(app.disableClick()).toBe(true);
    
    // Deselection starts. Each step takes 300ms.
    // Total cells = 1 (initially selected) + 5 (selected in loop) = 6
    tick(300); //First cell (0,0)
    expect(app.allData()[0][0]).toBe(1);
    
    tick(1500); // 5 more cells * 300ms
    expect(app.disableClick()).toBe(false);
    expect(app.orderOfSelection().length).toBe(0);
  }));
});

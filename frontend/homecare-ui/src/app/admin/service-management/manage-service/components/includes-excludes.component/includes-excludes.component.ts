import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { ServiceConstants } from '../../../../../core/constants/service.constants';

@Component({
  selector: 'app-includes-excludes',
  standalone: true,
  imports: [MatIcon, FormsModule],
  templateUrl: './includes-excludes.component.html',
  styleUrl: './includes-excludes.component.css',
})
export class IncludesExcludesComponent implements OnChanges {
  @Input() initialIncludes: string[] = [];
  @Input() initialExcludes: string[] = [];

  @Output() includesChange = new EventEmitter<string[]>();
  @Output() excludesChange = new EventEmitter<string[]>();

  includes: string[] = [];
  excludes: string[] = [];

  includesEnabled: boolean = true;
  excludesEnabled: boolean = true;

  includeError: string = '';
  excludeError: string = '';

  includeInputWarning: string = '';
  excludeInputWarning: string = '';

  readonly maxIncludeCount: number = ServiceConstants.Includes.MaxCount;
  readonly maxExcludeCount: number = ServiceConstants.Excludes.MaxCount;
  readonly maxIncludeLength: number = ServiceConstants.Includes.MaxItemLength;
  readonly maxExcludeLength: number = ServiceConstants.Excludes.MaxItemLength;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialIncludes'] && this.initialIncludes?.length) {
      this.includes = [...this.initialIncludes];
    }

    if (changes['initialExcludes'] && this.initialExcludes?.length) {
      this.excludes = [...this.initialExcludes];
    }
  }

  onIncludeInput(value: string): void {
    this.includeInputWarning =
      value.length >= this.maxIncludeLength
        ? `Maximum ${this.maxIncludeLength} characters reached.`
        : '';
  }

  onExcludeInput(value: string): void {
    this.excludeInputWarning =
      value.length >= this.maxExcludeLength
        ? `Maximum ${this.maxExcludeLength} characters reached.`
        : '';
  }

  addInclude(value: string): void {
    const text: string = value?.trim();
    this.includeError = '';

    if (!text || this.includes.includes(text)) return;

    if (this.includes.length >= this.maxIncludeCount) {
      this.includeError = `You can add at most ${this.maxIncludeCount} includes.`;
      return;
    }

    if (text.length > this.maxIncludeLength) {
      this.includeError = `Each include must be at most ${this.maxIncludeLength} characters.`;
      return;
    }

    if (this.includes.includes(text)) {
      this.includeError = 'This include already exists.';
      return;
    }

    this.includes.push(text);
    this.includeInputWarning = '';
    this.includesChange.emit([...this.includes]);
  }

  addExclude(value: string): void {
    const text: string = value?.trim();
    this.excludeError = '';

    if (!text || this.excludes.includes(text)) return;

    if (this.excludes.length >= this.maxExcludeCount) {
      this.excludeError = `You can add at most ${this.maxExcludeCount} excludes.`;
      return;
    }

    if (text.length > this.maxExcludeLength) {
      this.excludeError = `Each exclude must be at most ${this.maxExcludeLength} characters.`;
      return;
    }

    if (this.excludes.includes(text)) {
      this.excludeError = 'This exclude already exists.';
      return;
    }

    this.excludes.push(text);
    this.excludeInputWarning = '';
    this.excludesChange.emit([...this.excludes]);
  }

  removeInclude(index: number): void {
    this.includes.splice(index, 1);
    this.includeError = '';
    this.includesChange.emit([...this.includes]);
  }

  removeExclude(index: number): void {
    this.excludes.splice(index, 1);
    this.excludeError = '';
    this.excludesChange.emit([...this.excludes]);
  }

  get isIncludeLimitReached(): boolean {
    return this.includes.length >= this.maxIncludeCount;
  }

  get isExcludeLimitReached(): boolean {
    return this.excludes.length >= this.maxExcludeCount;
  }
}

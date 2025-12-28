export interface IObservable {
  subscribe: (listener: () => void) => () => void;
}

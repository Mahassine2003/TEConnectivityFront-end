/**
 * Utility to resolve System.Text.Json ReferenceHandler.Preserve payloads
 * Converts $id/$ref/$values into normal objects/arrays
 */

export interface JsonReference {
  $id?: string;
  $ref?: string;
  $values?: any[];
  [key: string]: any;
}

export class JsonReferenceResolver {
  private referenceMap = new Map<string, any>();

  /**
   * Resolves a JSON object that may contain reference handler payloads
   * @param obj The object to resolve
   * @returns The resolved object with all references dereferenced
   */
  resolve(obj: any): any {
    if (obj === null || obj === undefined) {
      return obj;
    }

    // Reset reference map for each resolution
    this.referenceMap.clear();

    return this.resolveValue(obj);
  }

  private resolveValue(value: any): any {
    if (value === null || value === undefined) {
      return value;
    }

    // Handle primitive types
    if (typeof value !== 'object') {
      return value;
    }

    // Handle arrays
    if (Array.isArray(value)) {
      return value.map(item => this.resolveValue(item));
    }

    // Handle objects with $ref (reference)
    if (value.$ref) {
      return this.resolveReference(value.$ref);
    }

    // Handle objects with $id (definition)
    if (value.$id) {
      // Store the object in reference map
      this.referenceMap.set(value.$id, value);
      
      // Remove $id from the object and resolve its properties
      const { $id, ...rest } = value;
      const resolved = this.resolveObject(rest);
      
      // Update the reference map with the resolved object
      this.referenceMap.set($id, resolved);
      
      return resolved;
    }

    // Handle objects with $values (array values)
    if (value.$values) {
      return this.resolveValue(value.$values);
    }

    // Handle regular objects
    return this.resolveObject(value);
  }

  private resolveObject(obj: any): any {
    const resolved: any = {};

    for (const [key, value] of Object.entries(obj)) {
      // Skip reference handler specific properties
      if (key.startsWith('$')) {
        continue;
      }

      resolved[key] = this.resolveValue(value);
    }

    return resolved;
  }

  private resolveReference(ref: string): any {
    const resolved = this.referenceMap.get(ref);
    if (resolved === undefined) {
      console.warn(`Reference ${ref} not found in reference map`);
      return null;
    }
    return resolved;
  }

  /**
   * Detects if an object contains reference handler payloads
   * @param obj The object to check
   * @returns True if the object contains reference handler properties
   */
  static isReferenceHandlerPayload(obj: any): boolean {
    if (obj === null || obj === undefined || typeof obj !== 'object') {
      return false;
    }

    // Check for reference handler specific properties
    return obj.$id !== undefined || obj.$ref !== undefined || obj.$values !== undefined;
  }

  /**
   * Recursively checks if any nested object contains reference handler payloads
   * @param obj The object to check
   * @returns True if any nested object contains reference handler properties
   */
  static containsReferenceHandlerPayload(obj: any): boolean {
    if (obj === null || obj === undefined) {
      return false;
    }

    if (typeof obj !== 'object') {
      return false;
    }

    if (Array.isArray(obj)) {
      return obj.some(item => this.containsReferenceHandlerPayload(item));
    }

    // Check current object
    if (this.isReferenceHandlerPayload(obj)) {
      return true;
    }

    // Check nested objects
    for (const value of Object.values(obj)) {
      if (this.containsReferenceHandlerPayload(value)) {
        return true;
      }
    }

    return false;
  }
}

/**
 * Convenience function to resolve reference handler payloads
 * @param obj The object to resolve
 * @returns The resolved object
 */
export function resolveJsonReferences(obj: any): any {
  const resolver = new JsonReferenceResolver();
  return resolver.resolve(obj);
}

/**
 * Convenience function to check if an object contains reference handler payloads
 * @param obj The object to check
 * @returns True if the object contains reference handler properties
 */
export function hasJsonReferences(obj: any): boolean {
  return JsonReferenceResolver.containsReferenceHandlerPayload(obj);
}

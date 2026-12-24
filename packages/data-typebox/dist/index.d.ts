export declare const selectSchemas: {
  athleteDisciplineMovements: import("@sinclair/typebox").TObject<{
    athleteId: import("@sinclair/typebox").TInteger;
    disciplineId: import("@sinclair/typebox").TInteger;
    disciplineMovementId: import("@sinclair/typebox").TInteger;
    exerciseId: import("@sinclair/typebox").TInteger;
  }>;
  athleteDisciplines: import("@sinclair/typebox").TObject<{
    athleteId: import("@sinclair/typebox").TInteger;
    disciplineId: import("@sinclair/typebox").TInteger;
  }>;
  athletes: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TInteger;
    email: import("@sinclair/typebox").TString;
    firstName: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    lastName: import("@sinclair/typebox").TString;
    organizationId: import("@sinclair/typebox").TInteger;
    password: import("@sinclair/typebox").TString;
    slug: import("@sinclair/typebox").TString;
  }>;
  coaches: import("@sinclair/typebox").TObject<{
    email: import("@sinclair/typebox").TString;
    firstName: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    lastName: import("@sinclair/typebox").TString;
    password: import("@sinclair/typebox").TString;
  }>;
  coachOrganizations: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TInteger;
    organizationId: import("@sinclair/typebox").TInteger;
  }>;
  coachSettings: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TInteger;
    defaultOrganizationId: import("@sinclair/typebox").TInteger;
  }>;
  disciplineMovements: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    disciplineId: import("@sinclair/typebox").TInteger;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    sortOrder: import("@sinclair/typebox").TInteger;
  }>;
  disciplines: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  exerciseMuscles: import("@sinclair/typebox").TObject<{
    exerciseId: import("@sinclair/typebox").TInteger;
    muscleId: import("@sinclair/typebox").TInteger;
    muscleRoleId: import("@sinclair/typebox").TInteger;
    weightPercentage: import("@sinclair/typebox").TNumber;
  }>;
  exerciseRelationships: import("@sinclair/typebox").TObject<{
    defaultTransferCoefficient: import("@sinclair/typebox").TNumber;
    disciplineId: import("@sinclair/typebox").TInteger;
    id: import("@sinclair/typebox").TInteger;
    roleId: import("@sinclair/typebox").TInteger;
    sourceExerciseId: import("@sinclair/typebox").TInteger;
    targetDisciplineMovementId: import("@sinclair/typebox").TInteger;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  exerciseRoles: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  exercises: import("@sinclair/typebox").TObject<{
    archivedAt: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    bodyweightCoefficient: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TNumber, import("@sinclair/typebox").TNull]>;
    code: import("@sinclair/typebox").TString;
    descriptionMarkdown: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    id: import("@sinclair/typebox").TInteger;
    imageUrl: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    isSystem: import("@sinclair/typebox").TBoolean;
    isUnilateral: import("@sinclair/typebox").TBoolean;
    loadingTypeId: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>;
    patternId: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>;
    publicationStatus: import("@sinclair/typebox").TEnum<{
      draft: "draft";
      published: "published";
    }>;
    shortInstructionsMarkdown: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    subtitle: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    title: import("@sinclair/typebox").TString;
    videoUrl: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  loadingTypes: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  metadata: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TInteger;
    key: import("@sinclair/typebox").TString;
    value: import("@sinclair/typebox").TString;
  }>;
  muscleRoles: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  muscles: import("@sinclair/typebox").TObject<{
    chain: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TEnum<{
      anterior: "anterior";
      posterior: "posterior";
    }>, import("@sinclair/typebox").TNull]>;
    code: import("@sinclair/typebox").TString;
    commonName: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    parentMuscleId: import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
  organizations: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
  }>;
  patterns: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TInteger;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TString;
    updatedAt: import("@sinclair/typebox").TString;
  }>;
};
export declare const insertSchemas: {
  athleteDisciplineMovements: import("@sinclair/typebox").TObject<{
    athleteId: import("@sinclair/typebox").TInteger;
    disciplineId: import("@sinclair/typebox").TInteger;
    disciplineMovementId: import("@sinclair/typebox").TInteger;
    exerciseId: import("@sinclair/typebox").TInteger;
  }>;
  athleteDisciplines: import("@sinclair/typebox").TObject<{
    athleteId: import("@sinclair/typebox").TInteger;
    disciplineId: import("@sinclair/typebox").TInteger;
  }>;
  athletes: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TInteger;
    email: import("@sinclair/typebox").TString;
    firstName: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    lastName: import("@sinclair/typebox").TString;
    organizationId: import("@sinclair/typebox").TInteger;
    password: import("@sinclair/typebox").TString;
  }>;
  coaches: import("@sinclair/typebox").TObject<{
    email: import("@sinclair/typebox").TString;
    firstName: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    lastName: import("@sinclair/typebox").TString;
    password: import("@sinclair/typebox").TString;
  }>;
  coachOrganizations: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TInteger;
    organizationId: import("@sinclair/typebox").TInteger;
  }>;
  coachSettings: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TInteger;
    defaultOrganizationId: import("@sinclair/typebox").TInteger;
  }>;
  disciplineMovements: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    disciplineId: import("@sinclair/typebox").TInteger;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    sortOrder: import("@sinclair/typebox").TInteger;
  }>;
  disciplines: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  exerciseMuscles: import("@sinclair/typebox").TObject<{
    exerciseId: import("@sinclair/typebox").TInteger;
    muscleId: import("@sinclair/typebox").TInteger;
    muscleRoleId: import("@sinclair/typebox").TInteger;
    weightPercentage: import("@sinclair/typebox").TNumber;
  }>;
  exerciseRelationships: import("@sinclair/typebox").TObject<{
    defaultTransferCoefficient: import("@sinclair/typebox").TNumber;
    disciplineId: import("@sinclair/typebox").TInteger;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    roleId: import("@sinclair/typebox").TInteger;
    sourceExerciseId: import("@sinclair/typebox").TInteger;
    targetDisciplineMovementId: import("@sinclair/typebox").TInteger;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  exerciseRoles: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  exercises: import("@sinclair/typebox").TObject<{
    archivedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    bodyweightCoefficient: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TNumber, import("@sinclair/typebox").TNull]>>;
    code: import("@sinclair/typebox").TString;
    descriptionMarkdown: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    imageUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    isSystem: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    isUnilateral: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    loadingTypeId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>>;
    patternId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>>;
    publicationStatus: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TEnum<{
      draft: "draft";
      published: "published";
    }>>;
    shortInstructionsMarkdown: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    subtitle: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    title: import("@sinclair/typebox").TString;
    videoUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  loadingTypes: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  metadata: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    key: import("@sinclair/typebox").TString;
    value: import("@sinclair/typebox").TString;
  }>;
  muscleRoles: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  muscles: import("@sinclair/typebox").TObject<{
    chain: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TEnum<{
      anterior: "anterior";
      posterior: "posterior";
    }>, import("@sinclair/typebox").TNull]>>;
    code: import("@sinclair/typebox").TString;
    commonName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    parentMuscleId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  organizations: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
  }>;
  patterns: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TString;
    description: import("@sinclair/typebox").TString;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TString;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
};
export declare const updateSchemas: {
  athleteDisciplineMovements: import("@sinclair/typebox").TObject<{
    athleteId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    disciplineId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    disciplineMovementId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    exerciseId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
  }>;
  athleteDisciplines: import("@sinclair/typebox").TObject<{
    athleteId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    disciplineId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
  }>;
  athletes: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    email: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    firstName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    lastName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    organizationId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    password: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  coaches: import("@sinclair/typebox").TObject<{
    email: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    firstName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    lastName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    password: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  coachOrganizations: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    organizationId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
  }>;
  coachSettings: import("@sinclair/typebox").TObject<{
    coachId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    defaultOrganizationId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
  }>;
  disciplineMovements: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    disciplineId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    sortOrder: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
  }>;
  disciplines: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  exerciseMuscles: import("@sinclair/typebox").TObject<{
    exerciseId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    muscleId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    muscleRoleId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    weightPercentage: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TNumber>;
  }>;
  exerciseRelationships: import("@sinclair/typebox").TObject<{
    defaultTransferCoefficient: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TNumber>;
    disciplineId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    roleId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    sourceExerciseId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    targetDisciplineMovementId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  exerciseRoles: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  exercises: import("@sinclair/typebox").TObject<{
    archivedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    bodyweightCoefficient: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TNumber, import("@sinclair/typebox").TNull]>>;
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    descriptionMarkdown: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    imageUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    isSystem: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    isUnilateral: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TBoolean>;
    loadingTypeId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>>;
    patternId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>>;
    publicationStatus: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TEnum<{
      draft: "draft";
      published: "published";
    }>>;
    shortInstructionsMarkdown: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    subtitle: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    title: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    videoUrl: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  loadingTypes: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  metadata: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    key: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    value: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  muscleRoles: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  muscles: import("@sinclair/typebox").TObject<{
    chain: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TEnum<{
      anterior: "anterior";
      posterior: "posterior";
    }>, import("@sinclair/typebox").TNull]>>;
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    commonName: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TString, import("@sinclair/typebox").TNull]>>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    parentMuscleId: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TUnion<[import("@sinclair/typebox").TInteger, import("@sinclair/typebox").TNull]>>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  organizations: import("@sinclair/typebox").TObject<{
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
  patterns: import("@sinclair/typebox").TObject<{
    code: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    id: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TInteger>;
    name: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    createdAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    updatedAt: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
  }>;
};
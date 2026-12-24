import { Type } from "@sinclair/typebox";
// src/lib/models.generated.ts
const selectSchemas = {
	athleteDisciplineMovements: Type.Object({
		athleteId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		disciplineMovementId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		exerciseId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	athleteDisciplines: Type.Object({
		athleteId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	athletes: Type.Object({
		coachId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		email: Type.String(),
		firstName: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		lastName: Type.String(),
		organizationId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		password: Type.String(),
		slug: Type.String()
	}),
	coaches: Type.Object({
		email: Type.String(),
		firstName: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		lastName: Type.String(),
		password: Type.String()
	}),
	coachOrganizations: Type.Object({
		coachId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		organizationId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	coachSettings: Type.Object({
		coachId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		defaultOrganizationId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	disciplineMovements: Type.Object({
		code: Type.String(),
		description: Type.String(),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		sortOrder: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	disciplines: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	exerciseMuscles: Type.Object({
		exerciseId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		muscleId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		muscleRoleId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		weightPercentage: Type.Number({
			minimum: 0,
			maximum: 100
		})
	}),
	exerciseRelationships: Type.Object({
		defaultTransferCoefficient: Type.Number({
			minimum: 0,
			maximum: 1
		}),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		roleId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		sourceExerciseId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		targetDisciplineMovementId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	exerciseRoles: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	exercises: Type.Object({
		archivedAt: Type.Union([Type.String({ format: "date-time" }), Type.Null()]),
		bodyweightCoefficient: Type.Union([Type.Number({
			minimum: 0,
			maximum: 1
		}), Type.Null()]),
		code: Type.String(),
		descriptionMarkdown: Type.Union([Type.String(), Type.Null()]),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		imageUrl: Type.Union([Type.String(), Type.Null()]),
		isSystem: Type.Boolean(),
		isUnilateral: Type.Boolean(),
		loadingTypeId: Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()]),
		patternId: Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()]),
		publicationStatus: Type.Enum({
			"draft": "draft",
			"published": "published"
		}),
		shortInstructionsMarkdown: Type.Union([Type.String(), Type.Null()]),
		subtitle: Type.Union([Type.String(), Type.Null()]),
		title: Type.String(),
		videoUrl: Type.Union([Type.String(), Type.Null()]),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	loadingTypes: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	metadata: Type.Object({
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		key: Type.String(),
		value: Type.String()
	}),
	muscleRoles: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	muscles: Type.Object({
		chain: Type.Union([Type.Enum({
			"anterior": "anterior",
			"posterior": "posterior"
		}), Type.Null()]),
		code: Type.String(),
		commonName: Type.Union([Type.String(), Type.Null()]),
		description: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		parentMuscleId: Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()]),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	}),
	organizations: Type.Object({
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String()
	}),
	patterns: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		name: Type.String(),
		createdAt: Type.String({ format: "date-time" }),
		updatedAt: Type.String({ format: "date-time" })
	})
};
const insertSchemas = {
	athleteDisciplineMovements: Type.Object({
		athleteId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		disciplineMovementId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		exerciseId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	athleteDisciplines: Type.Object({
		athleteId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	athletes: Type.Object({
		coachId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		email: Type.String(),
		firstName: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		lastName: Type.String(),
		organizationId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		password: Type.String()
	}),
	coaches: Type.Object({
		email: Type.String(),
		firstName: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		lastName: Type.String(),
		password: Type.String()
	}),
	coachOrganizations: Type.Object({
		coachId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		organizationId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	coachSettings: Type.Object({
		coachId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		defaultOrganizationId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	disciplineMovements: Type.Object({
		code: Type.String(),
		description: Type.String(),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		sortOrder: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})
	}),
	disciplines: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	exerciseMuscles: Type.Object({
		exerciseId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		muscleId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		muscleRoleId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		weightPercentage: Type.Number({
			minimum: 0,
			maximum: 100
		})
	}),
	exerciseRelationships: Type.Object({
		defaultTransferCoefficient: Type.Number({
			minimum: 0,
			maximum: 1
		}),
		disciplineId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		roleId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		sourceExerciseId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		targetDisciplineMovementId: Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	exerciseRoles: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	exercises: Type.Object({
		archivedAt: Type.Optional(Type.Union([Type.String({ format: "date-time" }), Type.Null()])),
		bodyweightCoefficient: Type.Optional(Type.Union([Type.Number({
			minimum: 0,
			maximum: 1
		}), Type.Null()])),
		code: Type.String(),
		descriptionMarkdown: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		imageUrl: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		isSystem: Type.Optional(Type.Boolean()),
		isUnilateral: Type.Optional(Type.Boolean()),
		loadingTypeId: Type.Optional(Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()])),
		patternId: Type.Optional(Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()])),
		publicationStatus: Type.Optional(Type.Enum({
			"draft": "draft",
			"published": "published"
		})),
		shortInstructionsMarkdown: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		subtitle: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		title: Type.String(),
		videoUrl: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	loadingTypes: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	metadata: Type.Object({
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		key: Type.String(),
		value: Type.String()
	}),
	muscleRoles: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	muscles: Type.Object({
		chain: Type.Optional(Type.Union([Type.Enum({
			"anterior": "anterior",
			"posterior": "posterior"
		}), Type.Null()])),
		code: Type.String(),
		commonName: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		description: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		parentMuscleId: Type.Optional(Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()])),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	organizations: Type.Object({
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String()
	}),
	patterns: Type.Object({
		code: Type.String(),
		description: Type.String(),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.String(),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	})
};
const updateSchemas = {
	athleteDisciplineMovements: Type.Object({
		athleteId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		disciplineId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		disciplineMovementId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		exerciseId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}))
	}),
	athleteDisciplines: Type.Object({
		athleteId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		disciplineId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}))
	}),
	athletes: Type.Object({
		coachId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		email: Type.Optional(Type.String()),
		firstName: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		lastName: Type.Optional(Type.String()),
		organizationId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		password: Type.Optional(Type.String())
	}),
	coaches: Type.Object({
		email: Type.Optional(Type.String()),
		firstName: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		lastName: Type.Optional(Type.String()),
		password: Type.Optional(Type.String())
	}),
	coachOrganizations: Type.Object({
		coachId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		organizationId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}))
	}),
	coachSettings: Type.Object({
		coachId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		defaultOrganizationId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}))
	}),
	disciplineMovements: Type.Object({
		code: Type.Optional(Type.String()),
		description: Type.Optional(Type.String()),
		disciplineId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		sortOrder: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}))
	}),
	disciplines: Type.Object({
		code: Type.Optional(Type.String()),
		description: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	exerciseMuscles: Type.Object({
		exerciseId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		muscleId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		muscleRoleId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		weightPercentage: Type.Optional(Type.Number({
			minimum: 0,
			maximum: 100
		}))
	}),
	exerciseRelationships: Type.Object({
		defaultTransferCoefficient: Type.Optional(Type.Number({
			minimum: 0,
			maximum: 1
		})),
		disciplineId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		roleId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		sourceExerciseId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		targetDisciplineMovementId: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	exerciseRoles: Type.Object({
		code: Type.Optional(Type.String()),
		description: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	exercises: Type.Object({
		archivedAt: Type.Optional(Type.Union([Type.String({ format: "date-time" }), Type.Null()])),
		bodyweightCoefficient: Type.Optional(Type.Union([Type.Number({
			minimum: 0,
			maximum: 1
		}), Type.Null()])),
		code: Type.Optional(Type.String()),
		descriptionMarkdown: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		imageUrl: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		isSystem: Type.Optional(Type.Boolean()),
		isUnilateral: Type.Optional(Type.Boolean()),
		loadingTypeId: Type.Optional(Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()])),
		patternId: Type.Optional(Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()])),
		publicationStatus: Type.Optional(Type.Enum({
			"draft": "draft",
			"published": "published"
		})),
		shortInstructionsMarkdown: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		subtitle: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		title: Type.Optional(Type.String()),
		videoUrl: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	loadingTypes: Type.Object({
		code: Type.Optional(Type.String()),
		description: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	metadata: Type.Object({
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		key: Type.Optional(Type.String()),
		value: Type.Optional(Type.String())
	}),
	muscleRoles: Type.Object({
		code: Type.Optional(Type.String()),
		description: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	muscles: Type.Object({
		chain: Type.Optional(Type.Union([Type.Enum({
			"anterior": "anterior",
			"posterior": "posterior"
		}), Type.Null()])),
		code: Type.Optional(Type.String()),
		commonName: Type.Optional(Type.Union([Type.String(), Type.Null()])),
		description: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		parentMuscleId: Type.Optional(Type.Union([Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		}), Type.Null()])),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	}),
	organizations: Type.Object({
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String())
	}),
	patterns: Type.Object({
		code: Type.Optional(Type.String()),
		description: Type.Optional(Type.String()),
		id: Type.Optional(Type.Integer({
			minimum: -0x80000000,
			maximum: 0x7fffffff
		})),
		name: Type.Optional(Type.String()),
		createdAt: Type.Optional(Type.String({ format: "date-time" })),
		updatedAt: Type.Optional(Type.String({ format: "date-time" }))
	})
};
export { insertSchemas, selectSchemas, updateSchemas };

//# sourceMappingURL=index.js.map
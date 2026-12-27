package linguaflow.architecture;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.dependencies.SlicesRuleDefinition.slices;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import java.util.List;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class LayerRulesTest {

    private static final List<String> CONTEXTS = List.of("settings", "lookup", "vocabulary", "studytime", "shadowing", "interfacetext");

    private static JavaClasses classes;

    @BeforeAll
    static void importClasses() {
        classes = new ClassFileImporter()
                .withImportOption(new ImportOption.DoNotIncludeTests())
                .importPackages("linguaflow");
    }

    @Test
    void domainMustNotDependOnApplicationOrAdapter() {
        for (String context : CONTEXTS) {
            noClasses()
                    .that()
                    .resideInAPackage("linguaflow." + context + ".domain..")
                    .should()
                    .dependOnClassesThat()
                    .resideInAnyPackage(
                            "linguaflow." + context + ".application..",
                            "linguaflow." + context + ".adapter..")
                    .allowEmptyShould(true)
                    .check(classes);
        }
    }

    @Test
    void applicationMustNotDependOnAdapter() {
        for (String context : CONTEXTS) {
            noClasses()
                    .that()
                    .resideInAPackage("linguaflow." + context + ".application..")
                    .should()
                    .dependOnClassesThat()
                    .resideInAPackage("linguaflow." + context + ".adapter..")
                    .allowEmptyShould(true)
                    .check(classes);
        }
    }

    @Test
    void domainMustNotDependOnFrameworks() {
        noClasses()
                .that()
                .resideInAnyPackage("..domain..")
                .should()
                .dependOnClassesThat()
                .resideInAnyPackage("org.springframework..", "jakarta.persistence..", "com.fasterxml.jackson..",
                        "com.ibm.icu..")
                .allowEmptyShould(true)
                .check(classes);
    }

    @Test
    void contextsMayOnlyUseEachOthersApplication() {
        for (String context : CONTEXTS) {
            for (String other : CONTEXTS) {
                if (context.equals(other)) {
                    continue;
                }
                noClasses()
                        .that()
                        .resideInAPackage("linguaflow." + context + "..")
                        .should()
                        .dependOnClassesThat()
                        .resideInAnyPackage("linguaflow." + other + ".domain..", "linguaflow." + other + ".adapter..")
                        .allowEmptyShould(true)
                        .check(classes);
            }
        }
    }

    /** 單字庫的類別不認得複習，清除進度經由 MemorizingProgress（20261225-153844）。 */
    @Test
    void vocabularyMustNotDependOnReview() {
        noClasses()
                .that()
                .resideInAnyPackage("linguaflow.vocabulary.domain..", "linguaflow.vocabulary.application..")
                .and()
                .resideOutsideOfPackages("linguaflow.vocabulary.domain.review..",
                        "linguaflow.vocabulary.application.review..")
                .should()
                .dependOnClassesThat()
                .resideInAnyPackage("linguaflow.vocabulary.domain.review..", "linguaflow.vocabulary.application.review..")
                .check(classes);
    }

    @Test
    void contextsMustNotHaveCycles() {
        slices()
                .matching("linguaflow.(*)..")
                .should()
                .beFreeOfCycles()
                .allowEmptyShould(true)
                .check(classes);
    }
}

package linguaflow.settings.adapter;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "settings")
class SettingsEntity {

    /** 唯一一列的識別。 */
    static final byte SINGLE_ROW_ID = 1;

    @Id
    private byte id;

    @Column(name = "native_language")
    private String nativeLanguage;

    @Column(name = "learning_language")
    private String learningLanguage;

    protected SettingsEntity() {
    }

    byte getId() {
        return id;
    }

    String getNativeLanguage() {
        return nativeLanguage;
    }

    void setNativeLanguage(String nativeLanguage) {
        this.nativeLanguage = nativeLanguage;
    }

    String getLearningLanguage() {
        return learningLanguage;
    }

    void setLearningLanguage(String learningLanguage) {
        this.learningLanguage = learningLanguage;
    }
}

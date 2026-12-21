package linguaflow.settings.adapter;

import org.springframework.data.jpa.repository.JpaRepository;

interface SpringDataSettingsRepository extends JpaRepository<SettingsEntity, Byte> {
}

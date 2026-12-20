package linguaflow.lookup.adapter.dictionaryimport;

import java.io.IOException;
import java.nio.file.Path;

/** 串流讀取一種語言的辭典檔。 */
public interface DictionaryReader {

    void read(Path source, DictionarySink sink) throws IOException;
}
